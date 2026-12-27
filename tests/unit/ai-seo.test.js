import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { SETTING_DEFAULTS } from "@/lib/settings/schemas";
import { INDEXNOW_KEY, indexNowEnabled, submitToIndexNow } from "@/lib/seo/indexnow";
import { openingHours, organizationGraph } from "@/lib/seo/organization";

/** AI SEO strategy (docs/AI-SEO-STRATEGY.md): structured data, llms.txt, IndexNow, one public domain. */

describe("structured data for search engines and AI assistants", () => {
  const graph = organizationGraph({ business: SETTING_DEFAULTS.business, social: { instagram: "https://instagram.com/x" }, seo: { defaultDescription: "Beauty services at home in Krishna Nagar." }, url: "https://www.avniglam.in", priceFrom: 299 });
  const salon = graph["@graph"].find((n) => n["@type"] === "BeautySalon");

  it("the business has a real description, logo, areas as places, a real price range and opening hours", () => {
    expect(salon.description).toBe("Beauty services at home in Krishna Nagar.");
    expect(salon.logo).toBe("https://www.avniglam.in/brand/avni-glam-logo.png");
    expect(salon.areaServed).toEqual([
      { "@type": "Place", name: "Jagat Puri, Delhi" },
      { "@type": "Place", name: "Krishna Nagar, Delhi" },
    ]);
    expect(salon.priceRange).toBe("From ₹299");
    expect(salon.openingHoursSpecification[0]).toMatchObject({ opens: "08:00", closes: "20:00" });
    expect(salon.sameAs).toEqual(["https://instagram.com/x"]);
    expect(salon["@id"]).toBe("https://www.avniglam.in/#business");
  });

  it("nothing is guessed: no price without one, unusual hours left out, no ratings", () => {
    const g = organizationGraph({ business: { ...SETTING_DEFAULTS.business, hours: "By appointment" }, social: {}, seo: {}, url: "https://x.in" });
    const s = g["@graph"][1];
    expect(s.priceRange).toBeUndefined();
    expect(s.openingHoursSpecification).toBeUndefined();
    expect(JSON.stringify(g)).not.toMatch(/aggregateRating|ratingValue/i);
    expect(openingHours("Every day, 9 am to 7:30 pm")[0]).toMatchObject({ opens: "09:00", closes: "19:30" });
  });
});

describe("llms.txt", () => {
  it("is built from the live settings, catalogue and FAQs", async () => {
    const { db } = await import("@/lib/db");
    const st = Date.now().toString(36);
    const cat = await db.serviceCategory.create({ data: { name: `Llms ${st}`, slug: `llms-${st}`, group: "HAIR", status: "PUBLISHED", tagline: "Hair care at home." } });
    await db.service.create({ data: { name: `Llms cut ${st}`, slug: `llms-cut-${st}`, categoryId: cat.id, status: "PUBLISHED", priceFrom: 499, summary: "A neat cut at home. More text.", duration: "45 min" } });
    const { buildLlmsTxt } = await import("@/lib/seo/llms");
    const txt = await buildLlmsTxt();
    expect(txt).toMatch(/^# /);
    expect(txt).toContain("## Contact and booking");
    expect(txt).toContain("## Areas served");
    expect(txt).toContain("## Services");
    expect(txt).toContain(`/service/llms-cut-${st}): A neat cut at home., 45 min, from ₹499`);
    expect(txt).toMatch(/- \[[^\]]+\]\(http[^)]+\/services\/[a-z0-9-]+\)/); // categories
    for (const m of txt.matchAll(/\/service\/([^)]+)\)/g)) expect(m[1]).toMatch(/^[a-z0-9-]+$/);
    expect(txt).not.toMatch(/undefined|null/);
  });
});

describe("IndexNow and one public domain", () => {
  it("the key file is public and matches; nothing is sent outside the live production site", async () => {
    expect(INDEXNOW_KEY).toMatch(/^[0-9a-f]{32}$/);
    expect(readFileSync(`public/${INDEXNOW_KEY}.txt`, "utf8").trim()).toBe(INDEXNOW_KEY);
    expect(indexNowEnabled()).toBe(false);
    expect(await submitToIndexNow(["/services"])).toBeNull();
  });

  it("the Vercel alias redirects permanently to www.avniglam.in, and no code points at vercel.app", async () => {
    const { default: config } = await import("../../next.config.mjs");
    const rules = await config.redirects();
    expect(rules).toContainEqual(expect.objectContaining({ has: [{ type: "host", value: "avniglam.vercel.app" }], destination: "https://www.avniglam.in/:path*", permanent: true }));
    expect(readFileSync("scripts/live-setup.mjs", "utf8")).not.toContain("vercel.app");
  });
});

describe("page SEO (Next.js metadata per page)", () => {
  it("every page gets the full set: title, description, canonical, Open Graph and Twitter", async () => {
    const { pageMetadata } = await import("@/lib/seo/meta");
    const m = await pageMetadata({ title: "Gold Facial at Home in Delhi", description: "A rich gold facial.", path: "/service/gold-facial" });
    expect(m.title).toBe("Gold Facial at Home in Delhi");
    expect(m.alternates.canonical).toBe("/service/gold-facial");
    expect(m.openGraph).toMatchObject({ siteName: "Avni Glam", locale: "en_IN", type: "website", url: "/service/gold-facial", title: "Gold Facial at Home in Delhi | Avni Glam", description: "A rich gold facial." });
    expect(m.openGraph.images[0].url).toMatch(/\/brand\/avni-glam-logo\.png$/);
    expect(m.twitter).toMatchObject({ card: "summary_large_image", title: "Gold Facial at Home in Delhi | Avni Glam" });
    const home = await pageMetadata({ path: "/" });
    expect(home.title).toEqual({ absolute: expect.any(String) }); // the site's default title from Settings > SEO
  });

  it("descriptions keep the local facts within 160 characters", async () => {
    const { localDescription } = await import("@/lib/seo/meta");
    const facts = "At home in Jagat Puri, Krishna Nagar and nearby Delhi. 45 min. From ₹499.";
    const out = localDescription("A rich gold facial for a warm, radiant finish before parties and functions. Book gold facial at home with Avni Glam.", facts);
    expect(out.length).toBeLessThanOrEqual(160);
    expect(out.endsWith(facts)).toBe(true);
    expect(out).not.toContain("Book gold facial");
    const full = "x".repeat(130);
    expect(localDescription(full, facts)).toBe(full);
    expect(localDescription("", facts)).toBe(facts);
  });
});
