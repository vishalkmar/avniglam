#!/usr/bin/env node
/**
 * Visual QA: full-page screenshots of key public pages at a given width.
 * Usage: node scripts/shots.mjs <outDir> [width] [path ...]
 */
import { chromium } from "@playwright/test";

const [out = "screenshots", width = "1440", ...paths] = process.argv.slice(2);
const list = paths.length ? paths : ["/", "/services", "/services/facial", "/service/gold-facial", "/categories", "/about", "/book", "/contact"];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: Number(width), height: 900 }, reducedMotion: "reduce" });
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(e.message));
for (const p of list) {
  const res = await page.goto(`${process.env.SHOT_BASE ?? "http://localhost:3000"}${p}`, { waitUntil: "networkidle" });
  // Paint every section for a full-page shot (the site skips off-screen sections until scrolled near).
  await page.addStyleTag({ content: ".cv-auto{content-visibility:visible!important}" });
  // Let lazy images load: scroll to the bottom and back.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 700) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(600);
  const name = (p === "/" ? "home" : p.slice(1).replace(/\//g, "_")) + `-${width}.png`;
  await page.screenshot({ path: `${out}/${name}`, fullPage: true });
  console.log(res.status(), p, "->", name);
}
if (errors.length) console.log("CONSOLE ERRORS:\n" + [...new Set(errors)].join("\n"));
await browser.close();
