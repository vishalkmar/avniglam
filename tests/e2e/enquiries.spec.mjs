import { hash } from "@node-rs/argon2";
import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

import { ARGON2_OPTIONS } from "../../src/lib/auth/argon-params.js";
import { signInWithOtp } from "./helpers.mjs";

/** Booking on WhatsApp, the contact form, admin inbox, enquiry detail, bell. */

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

test("every Book link opens WhatsApp with the service named", async ({ page, request }) => {
  await page.goto("/service/gold-facial");
  const book = page.getByRole("link", { name: "Book Gold Facial on WhatsApp" }).first();
  await expect(book).toHaveAttribute("href", "/book?service=gold-facial");
  await expect(book).toHaveAttribute("target", "_blank");
  const res = await request.get("/book?service=gold-facial", { maxRedirects: 0 });
  expect(res.status()).toBe(307);
  expect(decodeURIComponent(res.headers().location)).toMatch(/^https:\/\/wa\.me\/\d+\?text=.*Gold Facial/);
});

test("contact page: one form, checked, then WhatsApp with the details", async ({ page, context }) => {
  await context.route("https://wa.me/**", (r) => r.fulfill({ body: "ok" }));
  await page.goto("/contact", { waitUntil: "networkidle" });
  await expect(page.locator("main form")).toHaveCount(1);
  const form = page.getByRole("form", { name: "WhatsApp enquiry" });
  await form.getByRole("button", { name: "Send on WhatsApp" }).click();
  await expect(form.getByText("Enter your name.")).toBeVisible();
  await form.getByLabel("Your name").fill(`Visitor ${stamp}`);
  await form.getByLabel("Service you need").fill("Bridal makeup");
  const popup = context.waitForEvent("page");
  await form.getByRole("button", { name: "Send on WhatsApp" }).click();
  const url = decodeURIComponent((await popup).url());
  expect(url).toContain("https://wa.me/");
  expect(url).toContain(`Visitor ${stamp}`);
  expect(url).toContain("Bridal makeup");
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
