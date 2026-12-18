import { hash } from "@node-rs/argon2";
import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

import { ARGON2_OPTIONS } from "../../src/lib/auth/argon-params.js";
import { signInWithOtp } from "./helpers.mjs";

/** Booking dialog, /book, contact forms, thank-you page, admin inbox, enquiry detail, bell. */

const db = new PrismaClient();
const stamp = Date.now().toString(36);
const SHOTS = process.env.SHOT_DIR;
const editor = { email: `e2e-enq-editor-${stamp}@test.local`, password: `Enquiry-Editor-${stamp}` };

test.beforeAll(async () => {
  await db.adminUser.create({
    data: {
      email: editor.email,
      name: `Sales ${stamp}`,
      role: "EDITOR",
      passwordHash: await hash(editor.password, ARGON2_OPTIONS),
      mfaSetupAt: new Date(),
    },
  });
});
test.afterAll(async () => {
  await db.enquiry.deleteMany({ where: { OR: [{ email: { contains: stamp } }, { name: { contains: stamp } }] } });
  await db.$disconnect();
});

test("book a service from its page: dialog opens with the service, request lands on the thank-you page", async ({ page }) => {
  await page.goto("/service/gold-facial", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Book Gold Facial" }).first().click();
  const dialog = page.getByRole("dialog", { name: "Book Gold Facial" });
  await expect(dialog.getByRole("list", { name: "Chosen services" })).toContainText("Gold Facial");
  await dialog.getByLabel("Your name").fill(`Booking ${stamp}`);
  await dialog.getByLabel("Mobile number").fill("98100 12345");
  await dialog.getByLabel(/Email address/).fill(`booking-${stamp}@example.in`);
  await dialog.getByLabel("Preferred date").fill(new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10));
  await dialog.getByLabel("Preferred time").selectOption({ index: 2 });
  await dialog.getByLabel("Area / locality").fill("Sector 21");
  await dialog.getByLabel("Address", { exact: false }).last().fill("Flat 4, Test Apartments");
  // add a second service through the picker
  await dialog.getByRole("button", { name: "Add another service" }).click();
  await dialog.getByLabel("Search services").fill("full arms waxing");
  await dialog.getByRole("option", { name: /Full Arms Waxing/ }).click();
  await page.waitForTimeout(3500); // a human pace for the spam check
  await dialog.getByRole("button", { name: /Send booking request/ }).click();
  await expect(page).toHaveURL(/\/contact\/thank-you\?type=booking&ref=AV-[A-Z0-9]{6}$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Thank you. We have your booking request.");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const e = await db.enquiry.findFirst({ where: { email: `booking-${stamp}@example.in` } });
  expect(e).toMatchObject({ type: "BOOKING", status: "NEW", area: "Sector 21" });
  expect(e.serviceNames).toEqual(["Gold Facial", "Full Arms Waxing"]);
});

test("/book?service= preselects; the form explains what is missing", async ({ page }) => {
  await page.goto("/book?service=bridal-makeup", { waitUntil: "networkidle" });
  const form = page.getByRole("form", { name: "Booking enquiry" });
  await expect(form.getByRole("list", { name: "Chosen services" })).toContainText("Bridal Makeup");
  await form.getByRole("button", { name: /Send booking request/ }).click();
  await expect(form.getByText("Enter your name.")).toBeVisible();
  await expect(form.getByText("Enter the address where we should come.")).toBeVisible();
  await expect(page).toHaveURL(/\/book/);
});

test("contact page: question and call-back forms", async ({ page }) => {
  await page.goto("/contact", { waitUntil: "networkidle" });
  const tabs = page.getByRole("tablist", { name: "Choose a form" });
  await tabs.getByRole("tab", { name: "Request a call back" }).click();
  const cb = page.getByRole("form", { name: "Request a call back" });
  await cb.getByLabel("Your name").fill(`Callback ${stamp}`);
  await cb.getByLabel("Mobile number").fill("98100 12345");
  await page.waitForTimeout(3500);
  await cb.getByRole("button", { name: /Call me back/ }).click();
  await expect(page).toHaveURL(/thank-you\?type=callback/);
  expect(await db.enquiry.count({ where: { name: `Callback ${stamp}`, type: "CALLBACK" } })).toBe(1);
});

test("admin: bell shows new enquiries, inbox filters, detail changes status and keeps a timeline", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await db.enquiry.create({
    data: { type: "CALLBACK", name: `Bell ${stamp}`, phone: "9810012345", email: `bell-${stamp}@example.in` },
  });
  await signInWithOtp(page, editor.email, editor.password);
  const bell = page.getByTestId("enquiry-bell");
  await expect(bell).toHaveAccessibleName(/\d+ new enquir/);
  await bell.click();
  await page.getByRole("link", { name: "Open the inbox" }).click();
  await expect(page.getByRole("heading", { name: "Bookings & enquiries", level: 1 })).toBeVisible();
  await page.getByLabel(/Search name, phone/).fill(`Bell ${stamp}`);
  await expect(page.getByRole("row")).toHaveCount(2);
  await page
    .getByRole("row", { name: new RegExp(`Bell ${stamp}`) })
    .getByRole("link")
    .click();

  await expect(page.getByRole("heading", { level: 1 })).toHaveText(`Call back from Bell ${stamp}`);
  await page.getByLabel("Status", { exact: true }).selectOption("CONTACTED");
  await expect(page.getByText("Status updated.")).toBeVisible();
  await page.getByLabel("Assigned to").selectOption({ label: `Sales ${stamp}` });
  await expect(page.getByText("Assignment saved.")).toBeVisible();
  await page.getByLabel("Add an internal note").fill("Called back, wants a bridal trial in March.");
  await page.getByRole("button", { name: "Add note" }).click();
  const timeline = page.getByTestId("timeline");
  await expect(timeline).toContainText("status New → Contacted");
  await expect(timeline).toContainText(`assigned to Sales ${stamp}`);
  await expect(timeline).toContainText("Called back, wants a bridal trial in March.");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/p14-admin-enquiry-1280.png`, fullPage: true });

  const csv = await page.request.get(`/api/admin/enquiries/export?q=${encodeURIComponent(`Bell ${stamp}`)}`);
  expect(await csv.text()).toContain(`Bell ${stamp}`);
});
