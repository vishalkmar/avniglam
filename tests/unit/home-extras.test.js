import { afterEach, describe, expect, it } from "vitest";

import { parseSection, SECTIONS } from "@/lib/sections/registry";

/** Phase 9: home page extras are editable, validated and have defaults that match the original page. */
describe("home page extras", () => {
  it("defaults keep the original look", () => {
    expect(SECTIONS.heroCarousel.defaults).toMatchObject({ showBadge: true, badgeCenter: "Avni", showInset: true });
    expect(SECTIONS.whyChoose.defaults).toMatchObject({ badgeNumber: "30", showBadge: true });
    expect(SECTIONS.popularServices.defaults).toMatchObject({ pick: "auto", services: [] });
    expect(SECTIONS.faq.defaults).toMatchObject({ buttonText: "Still have a question?", buttonHref: "/contact" });
  });

  it("chosen services are slugs only, at most 12; colours are hex; links are safe", () => {
    const p = SECTIONS.popularServices.defaults;
    expect(parseSection("popularServices", { ...p, pick: "chosen", services: ["gold-facial", "bridal-makeup"] }).success).toBe(true);
    expect(parseSection("popularServices", { ...p, services: ["../etc/passwd"] }).success).toBe(false);
    expect(parseSection("popularServices", { ...p, services: Array.from({ length: 13 }, (_, i) => `s${i}`) }).success).toBe(false);
    const s = SECTIONS.serviceStories.defaults;
    expect(parseSection("serviceStories", { ...s, ringColor: "#B97F45", circleSize: "large" }).success).toBe(true);
    expect(parseSection("serviceStories", { ...s, ringColor: "gold" }).success).toBe(false);
    expect(parseSection("faq", { ...SECTIONS.faq.defaults, buttonHref: "javascript:alert(1)" }).success).toBe(false);
  });
});

describe("chosen services keep the chosen order", () => {
  const before = process.env.DATABASE_URL;
  afterEach(() => {
    process.env.DATABASE_URL = before;
  });
  it("returns them in the owner's order and skips unknown ones", async () => {
    process.env.DATABASE_URL = "";
    const { getServicesBySlugs } = await import("@/lib/sections/data");
    const list = await getServicesBySlugs(["bridal-makeup", "no-such", "gold-facial"]);
    expect(list.map((s) => s.slug)).toEqual(["bridal-makeup", "gold-facial"]);
  });
});
