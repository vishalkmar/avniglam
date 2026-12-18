#!/usr/bin/env node
/**
 * Makes small versions of every stock photo in public/images (run after adding a photo: npm run images).
 * The image loader (src/lib/media/imageLoader.js) serves these, so a card never downloads a full-size photo.
 */
import { existsSync, mkdirSync, readdirSync, statSync } from "node:fs";

import sharp from "sharp";

import { STOCK_WIDTHS } from "../src/lib/media/imageLoader.js";

const dir = "public/images";
mkdirSync(`${dir}/w`, { recursive: true });
let made = 0;
for (const file of readdirSync(dir).filter((f) => f.endsWith(".webp"))) {
  const name = file.slice(0, -5);
  for (const width of STOCK_WIDTHS) {
    const out = `${dir}/w/${name}-${width}.webp`;
    if (existsSync(out) && statSync(out).mtimeMs >= statSync(`${dir}/${file}`).mtimeMs) continue;
    await sharp(`${dir}/${file}`).resize({ width, withoutEnlargement: true }).webp({ quality: width < 700 ? 72 : 76 }).toFile(out);
    made++;
  }
}
console.log(`${made} photo sizes written to ${dir}/w`);
