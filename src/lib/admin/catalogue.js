import "server-only";

import { after } from "next/server";

import { invalidate, TAGS } from "@/lib/cache";
import { readCategoryContent } from "@/lib/catalogue/categoryContent";
import { readServiceContent } from "@/lib/catalogue/serviceContent";
import { db } from "@/lib/db";
import { HttpError } from "@/lib/http";
import { richTextFields } from "@/lib/sections/registry";
import { sanitizeRichText } from "@/lib/security/sanitize";
import { submitToIndexNow } from "@/lib/seo/indexnow";

/**
 * Shared server logic for the service catalogue admin: media checks, slug conflicts, 301 redirects
 * when a URL changes, soft delete and the editor's data shape.
 */

export const servicePath = (slug) => `/service/${slug}`;
export const categoryPath = (slug) => `/services/${slug}`;

const fieldError = (fields, message = "Please check the highlighted fields.") =>
  new HttpError(400, message, { body: { fields } });

/**
 * Every referenced file must be live, of the right type, and images need alt text. One query.
 * @param {{ path: string, id: string, kind: "image"|"pdf" }[]} refs
 */
export async function assertMediaRefs(refs) {
  const list = refs.filter((r) => r.id);
  if (!list.length) return;
  const found = await db.mediaAsset.findMany({
    where: { id: { in: [...new Set(list.map((r) => r.id))] }, deletedAt: null },
    select: { id: true, type: true, alt: true },
  });
  const byId = new Map(found.map((m) => [m.id, m]));
  const fields = {};
  for (const r of list) {
    const m = byId.get(r.id);
    if (!m) fields[r.path] = "This file was deleted from the media library.";
    else if (r.kind === "image" && m.type !== "IMAGE") fields[r.path] = "Choose an image.";
    else if (r.kind === "pdf" && m.type !== "PDF") fields[r.path] = "Choose a PDF.";
    else if (r.kind === "image" && !m.alt.trim())
      fields[r.path] = "Add alt text to this image in the media library first.";
  }
  if (Object.keys(fields).length) throw fieldError(fields, "Some files cannot be used.");
}

export async function assertSlugFree(model, slug, exceptId = null) {
  const hit = await db[model].findUnique({ where: { slug }, select: { id: true } });
  if (hit && hit.id !== exceptId) throw fieldError({ slug: "Another item already uses this URL slug." });
}

/**
 * Record 301s from old paths to new ones (Phase 12 todo 19), inside the caller's transaction.
 * - chains are collapsed (an older redirect pointing at an old path now points at the new path)
 * - a redirect whose source is now a live URL again is removed (no loops)
 * @param {import('@prisma/client').Prisma.TransactionClient} tx
 * @param {[string, string][]} moves [fromPath, toPath]
 */
export async function recordRedirects(tx, moves) {
  for (const [from, to] of moves) {
    if (from === to) continue;
    await tx.redirect.deleteMany({ where: { fromPath: to } });
    await tx.redirect.updateMany({ where: { toPath: from }, data: { toPath: to } });
    await tx.redirect.upsert({
      where: { fromPath: from },
      update: { toPath: to, statusCode: 301 },
      create: { fromPath: from, toPath: to, statusCode: 301 },
    });
  }
  return moves.some(([a, b]) => a !== b);
}

/** A soft-deleted row gives its slug back so a new item can use it. */
export const retiredSlug = (slug, id) => `${slug}--deleted-${id.slice(-8)}`.slice(0, 120);

export function invalidateCatalogue({ serviceSlugs = [], categorySlugs = [], redirects = false } = {}) {
  invalidate(
    TAGS.services,
    TAGS.categories,
    ...serviceSlugs.map((s) => TAGS.service(s)),
    ...categorySlugs.map((s) => TAGS.category(s)),
    ...(redirects ? [TAGS.redirects] : []),
  );
  // Tell search engines (IndexNow) which public pages changed, after the response is sent.
  const paths = [...serviceSlugs.map(servicePath), ...categorySlugs.map(categoryPath), "/services"];
  after(() => submitToIndexNow(paths));
}

/* ------------------------------------------------------------------ categories */

/** A category's or service's own page settings ready to store: rich text cleaned, every photo listed for the media check. */
export function categoryContentForSave(content) {
  const extra = content.extra.map((b) => {
    const data = { ...b.data };
    for (const field of richTextFields(b.type)) data[field] = sanitizeRichText(data[field] ?? "");
    return { ...b, data };
  });
  const refs = [
    { path: "content.photo2", id: content.photo2, kind: "image" },
    { path: "content.photo3", id: content.photo3, kind: "image" },
    ...extra.flatMap((b, i) => [
      { path: `content.extra.${i}`, id: b.data.imageId, kind: "image" },
      ...(Array.isArray(b.data.items) ? b.data.items : []).map((it) => ({ path: `content.extra.${i}`, id: it?.imageId, kind: "image" })),
    ]),
  ];
  return { content: { ...content, extra }, refs };
}

export function categoryEditorShape(c) {
  return {
    name: c.name,
    slug: c.slug,
    group: c.group,
    tagline: c.tagline ?? "",
    intro: c.intro,
    guide: c.guide,
    faqs: Array.isArray(c.faqs) ? c.faqs : [],
    imageId: c.imageId,
    status: c.status,
    seo: { title: "", description: "", noindex: false, ...(c.seo ?? {}) },
    content: readCategoryContent(c.content),
  };
}

/* ------------------------------------------------------------------ services */

export const serviceEditorInclude = {
  category: { select: { id: true, slug: true, name: true } },
  alsoIn: { select: { id: true, slug: true } },
  gallery: { orderBy: { order: "asc" }, select: { mediaId: true } },
};

export function serviceEditorShape(s) {
  return {
    name: s.name,
    slug: s.slug,
    categoryId: s.categoryId,
    alsoIn: (s.alsoIn ?? []).map((c) => c.id),
    summary: s.summary ?? "",
    description: s.description ?? "",
    benefits: s.benefits ?? [],
    includes: s.includes ?? [],
    suitableFor: s.suitableFor ?? [],
    preparation: s.preparation ?? "",
    aftercare: s.aftercare ?? "",
    duration: s.duration ?? "",
    priceFrom: s.priceFrom ?? null,
    priceNote: s.priceNote ?? "",
    showPrice: s.showPrice,
    faqs: Array.isArray(s.faqs) ? s.faqs : [],
    featured: s.featured,
    isPackage: s.isPackage,
    status: s.status,
    seo: { title: "", description: "", noindex: false, ...(s.seo ?? {}) },
    imageId: s.imageId,
    gallery: (s.gallery ?? []).map((g) => g.mediaId),
    content: readServiceContent(s.content),
  };
}

/** Checks every image a service refers to (main image and gallery). */
export function assertServiceMedia(data) {
  return assertMediaRefs([
    { path: "imageId", id: data.imageId, kind: "image" },
    ...data.gallery.map((id, i) => ({ path: `gallery.${i}`, id, kind: "image" })),
    ...(data.content ? categoryContentForSave(data.content).refs : []),
  ]);
}

/** Service columns from validated form data (nullable text columns store null instead of ""). */
export function serviceColumns(data) {
  const nul = (v) => (v === "" ? null : v);
  const { gallery: _g, alsoIn: _a, ...rest } = data;
  return { ...rest, duration: nul(rest.duration), priceNote: nul(rest.priceNote), ...(rest.content ? { content: categoryContentForSave(rest.content).content } : {}) };
}

/** Replace a service's gallery and extra categories inside a transaction. */
export async function writeServiceLinks(tx, serviceId, data) {
  await tx.serviceImage.deleteMany({ where: { serviceId } });
  if (data.gallery.length)
    await tx.serviceImage.createMany({
      data: data.gallery.map((mediaId, order) => ({ serviceId, mediaId, order })),
    });
  await tx.service.update({
    where: { id: serviceId },
    data: { alsoIn: { set: data.alsoIn.map((id) => ({ id })) } },
  });
}

/** Publishing (or un-publishing) needs the "publish" permission, editing a draft only "update". */
export function needsPublish(before, after) {
  return (before ?? "DRAFT") !== after && (before === "PUBLISHED" || after === "PUBLISHED");
}
