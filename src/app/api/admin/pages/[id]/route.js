import { after } from "next/server";

import { recordRedirects, retiredSlug } from "@/lib/admin/catalogue";
import { assertSectionMedia, assertTemplateRules, editorShape, loadPageForEditor } from "@/lib/admin/pages";
import { audit } from "@/lib/audit";
import { requirePermission } from "@/lib/auth/guard";
import { invalidate, TAGS } from "@/lib/cache";
import { db } from "@/lib/db";
import { assertSameOrigin, HttpError, json, readJson, route } from "@/lib/http";
import { assertUsableMedia } from "@/lib/media/service";
import { pagePublicPath } from "@/lib/pagePath";
import { submitToIndexNow } from "@/lib/seo/indexnow";
import { pagePatchSchema } from "@/lib/validation/pageAdmin";
import { pageDraftSchema } from "@/lib/validation/pages";

/** GET /api/admin/pages/:id — editor content (draft if present, else live). */
export const GET = route(async (_req, ctx) => {
  await requirePermission("read", "pages");
  const { id } = await ctx.params;
  return json({ ok: true, page: editorShape(await loadPageForEditor(id)) });
});

/**
 * PUT /api/admin/pages/:id { title, seo, sections } — save a DRAFT. The live page does not change;
 * the draft can be previewed and is published separately.
 */
export const PUT = route(async (req, ctx) => {
  assertSameOrigin(req);
  const user = await requirePermission("update", "pages");
  const { id } = await ctx.params;
  const { page } = await loadPageForEditor(id);
  // Two people editing: a save based on an older draft than someone else's newer one is refused.
  const base = req.headers.get("x-draft-base");
  if (base && page.draftAt && page.draftById && page.draftById !== user.id && new Date(base).getTime() !== page.draftAt.getTime())
    throw new HttpError(409, "Someone else saved a newer draft of this page. Reload to see it before saving again.");
  const draft = await readJson(req, pageDraftSchema, { maxBytes: 256 * 1024 });
  assertTemplateRules(page, draft.sections);
  await assertSectionMedia(draft.sections, draft.style);
  if (draft.seo.ogImageId) await assertUsableMedia(draft.seo.ogImageId, "image");
  await db.page.update({
    where: { id: page.id },
    data: { draftData: draft, draftAt: new Date(), draftById: user.id },
  });
  await audit({
    actorId: user.id,
    action: "page.draft_save",
    entity: "Page",
    entityId: page.id,
    diff: { sections: draft.sections.length },
  });
  return json({ ok: true, page: editorShape(await loadPageForEditor(id)) });
});

/**
 * PATCH /api/admin/pages/:id { slug?, unpublish? }
 * slug: new address; the old one keeps working as a permanent redirect and menu links follow.
 * unpublish: take the page off the website (the share photo is part of the draft SEO).
 */
export const PATCH = route(async (req, ctx) => {
  assertSameOrigin(req);
  const user = await requirePermission("update", "pages");
  const { id } = await ctx.params;
  const { page } = await loadPageForEditor(id);
  const change = await readJson(req, pagePatchSchema);
  if (change.publishAt !== undefined) {
    // Scheduled publish: needs the publish right and a saved draft; null cancels.
    await requirePermission("publish", "pages");
    if (change.publishAt && !page.draftData) throw new HttpError(400, "Save a draft first, then schedule it.");
    await db.page.update({ where: { id: page.id }, data: { publishAt: change.publishAt } });
    await audit({ actorId: user.id, action: change.publishAt ? "page.schedule" : "page.unschedule", entity: "Page", entityId: page.id, diff: { publishAt: change.publishAt } });
    return json({ ok: true, page: editorShape(await loadPageForEditor(id)) });
  }
  if (page.kind === "TEMPLATE") throw new HttpError(400, "A page template keeps its address and stays on the website.");
  const data = {};
  if (change.slug && change.slug !== page.slug) {
    if (page.slug === "home") throw new HttpError(400, "The home page always lives at /.");
    if (page.slug.startsWith("legal-") !== change.slug.startsWith("legal-"))
      throw new HttpError(400, "Legal pages keep an address starting with legal-, other pages cannot use it.", { body: { fields: { slug: "Not allowed here." } } });
    if (await db.page.findUnique({ where: { slug: change.slug }, select: { id: true } }))
      throw new HttpError(400, "A page already uses this address.", { body: { fields: { slug: "Already used." } } });
    data.slug = change.slug;
  }
  if (change.unpublish) {
    if (page.slug === "home") throw new HttpError(400, "The home page cannot be taken off the website.");
    data.status = "DRAFT";
  }
  const from = pagePublicPath(page.slug);
  await db.$transaction(async (tx) => {
    await tx.page.update({ where: { id: page.id }, data });
    if (data.slug) {
      const to = pagePublicPath(data.slug);
      await recordRedirects(tx, [[from, to]]);
      await tx.menuItem.updateMany({ where: { href: from }, data: { href: to } });
    }
  });
  invalidate(TAGS.page(page.slug), TAGS.pages, ...(data.slug ? [TAGS.page(data.slug), TAGS.redirects, TAGS.menu] : []));
  after(() => submitToIndexNow([pagePublicPath(page.slug), ...(data.slug ? [pagePublicPath(data.slug)] : [])]));
  await audit({ actorId: user.id, action: data.slug ? "page.rename" : change.unpublish ? "page.unpublish" : "page.update", entity: "Page", entityId: page.id, diff: data.slug ? { from: page.slug, to: data.slug } : undefined });
  return json({ ok: true, page: editorShape(await loadPageForEditor(id)) });
});

/** DELETE /api/admin/pages/:id — to the trash (restorable for 30 days). The home page cannot be deleted. */
export const DELETE = route(async (req, ctx) => {
  assertSameOrigin(req);
  const user = await requirePermission("delete", "pages");
  const { id } = await ctx.params;
  const { page } = await loadPageForEditor(id);
  if (page.slug === "home") throw new HttpError(400, "The home page cannot be deleted.");
  if (page.kind === "TEMPLATE") throw new HttpError(400, "A page template cannot be deleted. Hide its blocks instead.");
  await db.page.update({ where: { id: page.id }, data: { deletedAt: new Date(), status: "ARCHIVED", slug: retiredSlug(page.slug, page.id) } });
  await db.menuItem.updateMany({ where: { href: pagePublicPath(page.slug) }, data: { isVisible: false } });
  invalidate(TAGS.page(page.slug), TAGS.pages, TAGS.menu);
  after(() => submitToIndexNow([pagePublicPath(page.slug)]));
  await audit({ actorId: user.id, action: "page.delete", entity: "Page", entityId: page.id, diff: { slug: page.slug } });
  return json({ ok: true });
});
