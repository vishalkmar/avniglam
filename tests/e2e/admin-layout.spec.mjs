import { hash } from "@node-rs/argon2";
import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

import { ARGON2_OPTIONS } from "../../src/lib/auth/argon-params.js";

const db = new PrismaClient();
const stamp = Date.now();
const email = `e2e-layout-${stamp}@test.local`;
const password = `Layout-Review-${stamp}`;
let pages;
let business;

test.beforeAll(async () => {
  await db.adminUser.create({
    data: {
      email,
      name: "Layout reviewer",
      role: "SUPER_ADMIN",
      passwordHash: await hash(password, ARGON2_OPTIONS),
      emailOtpEnabled: false,
      mfaSetupAt: new Date(),
    },
  });
  pages = Object.fromEntries(
    (await db.page.findMany({ where: { slug: { in: ["home", "about", "contact"] } } })).map((page) => [
      page.slug,
      page.id,
    ]),
  );
  business = await db.siteSetting.findUnique({ where: { key: "business" } });
});

test.afterAll(async () => {
  if (business) await db.siteSetting.update({ where: { key: "business" }, data: { value: business.value } });
  await db.adminUser.deleteMany({ where: { email } });
  await db.$disconnect();
});

test.beforeEach(async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Username").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForURL((url) => url.pathname === "/admin");
});

async function noOverflow(page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
}

async function screenshot(page, name) {
  if (process.env.SHOT_DIR)
    await page.screenshot({ path: `${process.env.SHOT_DIR}/${name}.png`, fullPage: true });
}

test("settings index renders every group; business details save; logos and social links are reachable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/admin/settings");
  await expect(page.getByRole("heading", { name: "Site information", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /Service groups/ })).toBeVisible();
  await expect(page.getByText("This screen could not be loaded")).toHaveCount(0);
  await screenshot(page, "settings-desktop");
  await page.getByRole("link", { name: /Business & contact details/ }).click();
  await expect(page.getByRole("heading", { name: "Contact details", exact: true })).toBeVisible();
  const emailInput = page.locator('input[name="emails.0.email"]');
  await emailInput.fill("bookings@example.test");
  await page.getByRole("button", { name: "Save and publish", exact: true }).click();
  await expect(page.getByText("Business details saved. The website shows the change now.")).toBeVisible();
  await page.reload();
  await expect(emailInput).toHaveValue("bookings@example.test");
  await screenshot(page, "business-desktop");
  await page
    .getByRole("navigation", { name: "Settings", exact: true })
    .getByRole("link", { name: "Logo & header" })
    .click();
  await expect(page.getByRole("heading", { name: "Logo & brand", exact: true })).toBeVisible();
  await expect(page.getByText("Logo for light backgrounds", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Choose image", exact: true }).first().click();
  await expect(page.getByRole("dialog", { name: "Choose an image" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page
    .getByRole("navigation", { name: "Settings", exact: true })
    .getByRole("link", { name: "Social media links" })
    .click();
  await expect(page.getByLabel("Instagram", { exact: true })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await noOverflow(page);
  await screenshot(page, "settings-mobile");
});

test("About and Contact sections have readable fields and usable drawers on mobile", async ({ page }) => {
  for (const slug of ["about", "contact"]) {
    await page.goto(`/admin/pages/${pages[slug]}`);
    await expect(page.getByRole("heading", { name: "Page content", exact: true })).toBeVisible();
    if (slug === "contact")
      await expect(page.getByRole("link", { name: "Edit contact details", exact: true })).toBeVisible();
    await page
      .getByRole("button", { name: /^Edit / })
      .first()
      .click();
    const drawer = page.getByRole("dialog", { name: /^Edit:/ });
    await expect(drawer).toBeVisible();
    await expect(drawer.getByLabel("Title", { exact: true })).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    await noOverflow(page);
    const input = drawer.getByLabel("Title", { exact: true });
    expect((await input.boundingBox()).width).toBeGreaterThan(280);
    await screenshot(page, `${slug}-editor-mobile`);
    await page.keyboard.press("Escape");
    await page.setViewportSize({ width: 1440, height: 1000 });
  }
});

test("visual editor repeaters fit desktop, tablet and phone without squeezed fields", async ({ page }) => {
  const libraryRequests = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/api/admin/media") libraryRequests.push(request.url());
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`/admin/editor/${pages.home}`);
  await page
    .getByRole("complementary", { name: "Blocks", exact: true })
    .getByRole("button", { name: "Service stories", exact: true })
    .click();
  const inspector = page.getByRole("complementary", { name: "Inspector", exact: true });
  const name = inspector.getByLabel("Name", { exact: true }).first();
  await expect(name).toBeVisible();
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await noOverflow(page);
    expect((await name.boundingBox()).width).toBeGreaterThan(260);
    expect(await inspector.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
    const card = inspector.locator(".admin-repeat-item").first();
    expect(
      await card.evaluate((node) => parseFloat(getComputedStyle(node).borderRadius)),
    ).toBeLessThanOrEqual(10);
    await screenshot(page, `visual-editor-${width}`);
  }
  expect(libraryRequests).toHaveLength(0);
  await page.getByRole("button", { name: "Preview page", exact: true }).click();
  await expect(page.locator(".admin-editor-canvas")).toBeVisible();
  await expect(inspector).toBeHidden();
  await page.getByRole("button", { name: "Sections", exact: true }).click();
  await page
    .getByRole("complementary", { name: "Blocks", exact: true })
    .getByRole("button", { name: "Bridal journey", exact: true })
    .click();
  await expect(inspector).toBeVisible();
  expect((await inspector.locator("textarea").first().boundingBox()).width).toBeGreaterThan(260);
  expect(await inspector.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
});
