import { describe, expect, it } from "vitest";

import { db } from "@/lib/db";
import { organizationGraph } from "@/lib/seo/organization";
import { SETTING_DEFAULTS } from "@/lib/settings/schemas";

/** Structured data and sitemap. */

describe("Organization and BeautySalon data", () => {
  it("uses the admin's NAP exactly, links the Google profile, invents nothing", () => {
    const business = {
      ...SETTING_DEFAULTS.business,
      address: { line1: "12 Rose Lane", line2: "Sector 21", city: "Gurugram", pin: "122001", state: "Haryana", country: "India" },
      googleBusinessUrl: "https://maps.app.goo.gl/abc",
    };
    const g = organizationGraph({ business, social: { instagram: "https://instagram.com/avni", x: "" }, seo: {}, url: "https://example.in" });
    const [org, local] = g["@graph"];
    expect(org.name).toBe(business.name);
    expect(local["@type"]).toBe("BeautySalon");
    expect(local.address.streetAddress).toBe("12 Rose Lane, Sector 21");
    expect(local.address.postalCode).toBe("122001");
    expect(local.telephone).toBe(business.phones[0].number);
    // Areas: one Place per locality in "Areas, one by one", with the city; the sentence only when that list is empty.
    expect(local.areaServed).toEqual(business.areaList.map((name) => ({ "@type": "Place", name: `${name}, Gurugram` })));
    const plain = organizationGraph({ business: { ...business, areaList: [] }, social: {}, seo: {}, url: "https://example.in" })["@graph"][1];
    expect(plain.areaServed).toBe(business.serviceAreas);
    expect(org.sameAs).toEqual(["https://instagram.com/avni", "https://maps.app.goo.gl/abc"]);
    expect(local.hasMap).toBe("https://maps.app.goo.gl/abc");
    const text = JSON.stringify(g);
    for (const invented of ["aggregateRating", "review", "priceRange", "offers", "foundingDate"]) expect(text).not.toContain(invented);
  });

  it("publishes no address when the brand has none (home service)", () => {
    const g = organizationGraph({ business: { ...SETTING_DEFAULTS.business, address: { line1: "", line2: "", city: "", pin: "", state: "", country: "India" } }, social: {}, seo: {}, url: "https://example.in" });
    expect(g["@graph"][1].address).toBeUndefined();
  });
});

describe("sitemap", () => {
  it("lists published pages, categories, services and articles; never drafts or deleted items", async () => {
    const stamp = Date.now();
    const cat = await db.serviceCategory.create({ data: { name: `Sm ${stamp}`, slug: `sm-${stamp}`, group: "FACE_SKIN", status: "PUBLISHED" } });
    await db.service.create({ data: { name: `Sm live ${stamp}`, slug: `sm-live-${stamp}`, categoryId: cat.id, status: "PUBLISHED" } });
    await db.service.create({ data: { name: `Sm draft ${stamp}`, slug: `sm-draft-${stamp}`, categoryId: cat.id, status: "DRAFT" } });
    await db.service.create({ data: { name: `Sm gone ${stamp}`, slug: `sm-gone-${stamp}`, categoryId: cat.id, status: "PUBLISHED", deletedAt: new Date() } });
    const { sitemapEntries } = await import("@/lib/seo/sitemap");
    const urls = (await sitemapEntries()).map((e) => e.url);
    expect(urls).toContain(`http://localhost:3000/services/sm-${stamp}`);
    expect(urls).toContain(`http://localhost:3000/service/sm-live-${stamp}`);
    expect(urls.some((u) => u.includes(`sm-draft-${stamp}`) || u.includes(`sm-gone-${stamp}`))).toBe(false);
    expect(urls.some((u) => /\/admin|\/api\//.test(u))).toBe(false);
  });
});
