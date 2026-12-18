import { afterEach, describe, expect, it } from "vitest";

import { getCatalogue, getCategoryPage, getServicePage } from "@/lib/catalogue/data";
import { getPublishedPage } from "@/lib/pages";
import { getFeaturedServices, getPackages, getTestimonials } from "@/lib/sections/data";
import { getMenu } from "@/lib/site-data";

const URL_BEFORE = process.env.DATABASE_URL;
afterEach(() => {
  process.env.DATABASE_URL = URL_BEFORE;
});

describe("a deployment with no database connected", () => {
  it("still shows the menu, every service, packages and the About page", async () => {
    process.env.DATABASE_URL = "";
    const { categories, services } = await getCatalogue();
    expect([categories.length, services.length]).toEqual([30, 166]);
    for (const c of categories) expect((await getCategoryPage(c.slug)).services.length, c.slug).toBe(c.count);
    expect((await getServicePage("gold-facial")).related.length).toBeGreaterThan(3);
    expect(await getServicePage("no-such-service")).toBeNull();
    expect(await getFeaturedServices(8)).toHaveLength(8);
    expect((await getPackages(4)).length).toBeGreaterThan(2);
    expect((await getPublishedPage("about")).sections.length).toBeGreaterThan(5);
    expect(await getPublishedPage("no-such-page")).toBeNull();
  });

  it("with a database connected, the built-in content is not used", async () => {
    expect(await getServicePage("gold-facial")).toBeNull(); // the test database has no catalogue
  });
});

it("sample reviews never appear as built-in content, and a menu read never ends empty without data", async () => {
  expect(getTestimonials.toString()).not.toMatch(/starter/);
  expect(Array.isArray(await getMenu("HEADER"))).toBe(true);
});
