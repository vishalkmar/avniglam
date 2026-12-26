#!/usr/bin/env node
/**
 * Moves the bundled photos into Cloudinary and the photo library: npm run media:import
 * (live database: npm run media:import -- --live).
 *
 * 1. Uploads every public/images/*.webp once to Cloudinary as "avni/stock/<name>" (an existing file
 *    is reused, so the local and the live database share one copy).
 * 2. Adds each one to the photo library (MediaAsset) with its description.
 * 3. Links them where the site shows them: each service, each category and every section photo.
 *    Only empty spots are filled: a photo the owner uploaded is never replaced.
 * Safe to run again: nothing is uploaded or linked twice.
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";

import { PrismaClient } from "@prisma/client";
import sharp from "sharp";

import { CATEGORY_IMAGE, GROUP_GALLERY, SERVICE_IMAGE, STOCK } from "../src/lib/stockImages.js";

const live = process.argv.includes("--live");
// Values already set in the environment win; the file only fills the gaps.
process.loadEnvFile(live ? ".env.live" : ".env.local");

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;
if (!cloudName || !apiKey || !apiSecret) {
  console.error("Cloudinary is not set: add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.");
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is empty.");
  process.exit(1);
}

const DIR = "public/images";
const PREFIX = "avni/stock";
const auth = `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString("base64")}`;
const sign = (params) =>
  createHash("sha1")
    .update(
      Object.keys(params)
        .sort()
        .map((k) => `${k}=${params[k]}`)
        .join("&") + apiSecret,
    )
    .digest("hex");

/** What Cloudinary already holds for a public id, or null. */
async function existing(publicId) {
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/resources/image/upload/${publicId}`, {
    headers: { authorization: auth },
    signal: AbortSignal.timeout(30_000),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Cloudinary lookup failed (${res.status})`);
  return res.json();
}

async function upload(publicId, buffer) {
  const params = { public_id: publicId, timestamp: Math.floor(Date.now() / 1000), overwrite: "false", unique_filename: "false" };
  const form = new FormData();
  for (const [k, v] of Object.entries(params)) form.set(k, String(v));
  form.set("api_key", apiKey);
  form.set("signature", sign(params));
  form.set("file", new Blob([buffer]));
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: "POST", body: form, signal: AbortSignal.timeout(120_000) });
  if (!res.ok) throw new Error(`Cloudinary upload failed (${res.status}): ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

// Descriptions and library folders, from the same tables the site uses.
const byFile = new Map();
const note = (photo, folder) => {
  const name = photo.src.split("/").pop().replace(/\.webp$/, "");
  const prev = byFile.get(name);
  byFile.set(name, { alt: prev?.alt ?? photo.alt, folder: prev?.folder ?? folder });
};
for (const p of Object.values(SERVICE_IMAGE)) note(p, "services");
for (const p of Object.values(CATEGORY_IMAGE)) note(p, "categories");
for (const p of Object.values(STOCK)) note(p, "pages");

const db = new PrismaClient();
const files = readdirSync(DIR).filter((f) => f.endsWith(".webp")).sort();
const idByName = new Map();
let uploaded = 0;
let reused = 0;
let failed = 0;

let next = 0;
async function worker() {
  while (next < files.length) {
    const file = files[next++];
    const name = file.slice(0, -5);
    const publicId = `${PREFIX}/${name}`;
    try {
      const row = await db.mediaAsset.findUnique({ where: { publicId }, select: { id: true } });
      if (row) {
        idByName.set(name, row.id);
        reused++;
        continue;
      }
      const buffer = readFileSync(`${DIR}/${file}`);
      const meta = await sharp(buffer).metadata();
      const r = (await existing(publicId)) ?? (uploaded++, await upload(publicId, buffer));
      const info = byFile.get(name) ?? { alt: name.replace(/^s-/, "").replace(/-/g, " "), folder: "pages" };
      const asset = await db.mediaAsset.create({
        data: {
          publicId,
          url: r.secure_url,
          type: "IMAGE",
          format: r.format ?? "webp",
          bytes: r.bytes ?? buffer.length,
          width: r.width ?? meta.width ?? null,
          height: r.height ?? meta.height ?? null,
          alt: info.alt,
          folder: info.folder,
          originalName: file,
          driver: "cloudinary",
          version: r.version ?? 1,
          sha256: createHash("sha256").update(buffer).digest("hex"),
        },
        select: { id: true },
      });
      idByName.set(name, asset.id);
    } catch (err) {
      failed++;
      console.error(`  ${file}: ${err.message}`);
    }
  }
}
console.log(`Photos: ${files.length} files, importing...`);
await Promise.all(Array.from({ length: 6 }, worker));
console.log(`  ${uploaded} uploaded to Cloudinary, ${files.length - uploaded - reused - failed} found there already, ${reused} already in the library, ${failed} failed`);

const mediaFor = (photo) => photo && idByName.get(photo.src.split("/").pop().replace(/\.webp$/, ""));

// Services and categories: fill only empty photos.
let services = 0;
for (const s of await db.service.findMany({ where: { imageId: null }, select: { id: true, slug: true } })) {
  const id = mediaFor(SERVICE_IMAGE[s.slug]);
  if (id) {
    await db.service.update({ where: { id: s.id }, data: { imageId: id } });
    services++;
  }
}
let categories = 0;
for (const c of await db.serviceCategory.findMany({ where: { imageId: null }, select: { id: true, slug: true } })) {
  const id = mediaFor(CATEGORY_IMAGE[c.slug]);
  if (id) {
    await db.serviceCategory.update({ where: { id: c.id }, data: { imageId: id } });
    categories++;
  }
}

/** Every { imageId, stock } pair in section data gets the library photo for its stock key. */
function linkStock(value) {
  let changed = 0;
  const walk = (v) => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (!v || typeof v !== "object") return;
    if (typeof v.stock === "string" && Object.hasOwn(v, "imageId") && !v.imageId) {
      const id = mediaFor(STOCK[v.stock]);
      if (id) {
        v.imageId = id;
        changed++;
      }
    }
    Object.values(v).forEach(walk);
  };
  walk(value);
  return changed;
}
let sectionPhotos = 0;
for (const s of await db.section.findMany({ select: { id: true, data: true } })) {
  const data = structuredClone(s.data);
  const n = linkStock(data);
  if (n) {
    await db.section.update({ where: { id: s.id }, data: { data } });
    sectionPhotos += n;
  }
}
for (const p of await db.page.findMany({ select: { id: true, draftData: true } })) {
  if (!p.draftData) continue;
  const draft = structuredClone(p.draftData);
  if (draft && linkStock(draft)) await db.page.update({ where: { id: p.id }, data: { draftData: draft } });
}

// Site photos (group photos, banners): filled once, when the owner has not chosen any yet.
const setting = await db.siteSetting.findUnique({ where: { key: "photos" } });
let sitePhotos = "kept";
if (!setting || JSON.stringify(setting.value).indexOf("imageId") === -1) {
  const ids = (photos) => photos.map((p) => ({ imageId: mediaFor(p) })).filter((p) => p.imageId);
  const value = {
    groups: Object.fromEntries(Object.entries(GROUP_GALLERY).map(([k, list]) => [k, ids(list)])),
    categoriesBanner: ids([STOCK.brideGoldVeil, STOCK.hairFlowers, STOCK.creamTexture]),
    contactBanner: mediaFor(STOCK.brideSmile) ?? null,
  };
  await db.siteSetting.upsert({ where: { key: "photos" }, update: { value }, create: { key: "photos", value } });
  sitePhotos = "filled";
}
console.log(`Site photos: ${sitePhotos}.`);
console.log(`Linked: ${services} services, ${categories} categories, ${sectionPhotos} section photos.`);
await db.$disconnect();
if (failed) process.exitCode = 1;
