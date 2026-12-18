#!/usr/bin/env node
/**
 * How long a click takes to show the next page, in a real browser.
 * Usage (after `npm run fast`): node scripts/click-speed.mjs [http://localhost:3000]
 */
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:3000";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const steps = [
  ["/", "/services"],
  ["/services", "/about"],
  ["/about", "/contact"],
  ["/contact", "/journal"],
  ["/journal", "/"],
  ["/services/facial", "/service/gold-facial"],
  ["/service/gold-facial", "/services/facial"],
  ["/categories", "/services/makeup"],
];
const times = [];
for (const [from, to] of steps) {
  await page.goto(base + from, { waitUntil: "load" });
  await page.waitForTimeout(1200);
  const link = page.locator(`main a[href="${to}"]:visible, header nav a[href="${to}"]:visible`).first();
  await link.scrollIntoViewIfNeeded();
  await link.hover();
  await page.waitForTimeout(120); // a person's hand takes about this long from pointing to pressing
  const ms = await page.evaluate(
    ([href]) =>
      new Promise((done) => {
        const a = [...document.querySelectorAll(`a[href="${href}"]`)].find((x) => x.matches(":hover")) ?? document.querySelector(`a[href="${href}"]`);
        const old = document.querySelector("main h1");
        const t = performance.now();
        a.click();
        const tick = () => {
          const h = document.querySelector("main h1");
          if (location.pathname === href && h && h !== old) requestAnimationFrame(() => done(Math.round(performance.now() - t)));
          else requestAnimationFrame(tick);
        };
        tick();
      }),
    [to],
  );
  times.push(ms);
  console.log(`${String(ms).padStart(5)} ms  ${from} -> ${to}`);
}
console.log(`average ${Math.round(times.reduce((a, b) => a + b, 0) / times.length)} ms`);
await browser.close();
