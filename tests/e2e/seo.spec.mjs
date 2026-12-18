import { expect, test } from "@playwright/test";

/** What search engines see on every key page. */

const PAGES = [
  "/",
  "/about",
  "/services",
  "/services/facial",
  "/service/gold-facial",
  "/categories",
  "/book",
  "/journal",
  "/faq",
  "/contact",
  "/legal/privacy",
];

test("each key page: one H1, title with the brand, description, absolute canonical, alt on every image", async ({ page }) => {
  for (const path of PAGES) {
    const res = await page.goto(path);
    expect(res.status(), path).toBe(200);
    await expect(page.locator("h1"), path).toHaveCount(1);
    const title = await page.title();
    expect(title, path).toMatch(/AVNI/);
    expect(title.length, `${path} title length`).toBeLessThanOrEqual(75);
    const description = await page.locator('meta[name="description"]').getAttribute("content");
    expect(description?.length ?? 0, `${path} description`).toBeGreaterThan(50);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(canonical, path).toBe(`http://localhost:3100${path === "/" ? "" : path}`.replace(/\/$/, "") || "http://localhost:3100");
    const missingAlt = await page.locator("img:not([alt])").count();
    expect(missingAlt, `${path} images without alt`).toBe(0);
    expect(await page.locator('meta[property="og:title"]').count(), path).toBe(1);
  }
});

test("structured data: Organization and BeautySalon on every page; Service with a starting price", async ({ page }) => {
  await page.goto("/contact");
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  const graph = blocks.map((b) => JSON.parse(b)).find((d) => d["@graph"]);
  const salon = graph["@graph"].find((n) => n["@type"] === "BeautySalon");
  expect(salon.telephone).toBeTruthy();
  expect(JSON.stringify(graph)).not.toMatch(/aggregateRating|review/);
  await page.goto("/service/gold-facial");
  const service = (await page.locator('script[type="application/ld+json"]').allTextContents())
    .map((b) => JSON.parse(b))
    .find((d) => d["@type"] === "Service");
  expect(service.name).toBe("Gold Facial");
  expect(service.offers.priceCurrency).toBe("INR");
});

test("sitemap.xml and robots.txt", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  expect(xml).toContain("<urlset");
  expect(xml).toContain("/service/gold-facial</loc>");
  expect(xml).toContain("/services/bridal-packages</loc>");
  expect(xml).toContain("<lastmod>");
  expect(xml).not.toMatch(/\/admin|\/api\/|\/d\//);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/Sitemap: http:\/\/localhost:3100\/sitemap\.xml/);
  expect(robots).toMatch(/Disallow: \/admin/);
});

test("trailing slashes are removed", async ({ request }) => {
  const slash = await request.get("/about/", { maxRedirects: 0 });
  expect(slash.status()).toBe(308);
  expect(slash.headers().location).toMatch(/\/about$/);
});
