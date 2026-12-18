#!/usr/bin/env node
/** Smoke test of the booking flow against a running server: dialog opens with the service, submits, shows reference. */
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:3000";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto(`${base}/service/gold-facial`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: "Book Gold Facial" }).first().click();
const dialog = page.getByRole("dialog");
await dialog.getByText("Gold Facial").first().waitFor();
await dialog.getByLabel("Your name").fill("Test Client");
await dialog.getByLabel("Mobile number").fill("98100 12345");
const d = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
await dialog.getByLabel("Preferred date").fill(d);
await dialog.getByLabel("Preferred time").selectOption({ index: 2 });
await dialog.getByLabel("Area / locality").fill("Sector 21");
await dialog.getByLabel("Address", { exact: false }).last().fill("Flat 4, Test Apartments");
await page.waitForTimeout(5000); // human pace for the spam check, and time for the security check
await dialog.getByRole("button", { name: /Send booking request/ }).click();
try {
  await page.waitForURL(/thank-you/, { timeout: 15000 });
} catch {
  const alerts = await page.getByRole("alert").allInnerTexts();
  console.log("NOT SENT. Alerts:", alerts);
  await page.screenshot({ path: process.argv[3] ?? "booking-failed.png" });
  await browser.close();
  process.exit(1);
}
console.log("landed:", page.url());
console.log("heading:", await page.getByRole("heading", { level: 1 }).innerText());
await page.screenshot({ path: process.argv[3] ?? "thank-you.png", fullPage: true });
if (errors.length) console.log("PAGE ERRORS:", errors.join("\n"));
await browser.close();
