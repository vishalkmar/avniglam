import {
  assertMediaRefs,
  assertSlugFree,
  categoryContentForSave,
  categoryEditorShape,
  categoryPath,
  invalidateCatalogue,
  needsPublish,
  recordRedirects,
  retiredSlug,
} from "@/lib/admin/catalogue";
import { audit } from "@/lib/audit";
import { denyAccess, requirePermission } from "@/lib/auth/guard";
import { can } from "@/lib/auth/permissions";
import { db } from "@/lib/db";
import { assertSameOrigin, HttpError, json, readJson, route } from "@/lib/http";
import { saveRevision } from "@/lib/revisions";
import { sanitizeRichText } from "@/lib/security/sanitize";
import { idSchema } from "@/lib/validation/auth";
import { categorySchema } from "@/lib/validation/catalogue";

async function load(ctx) {
  const { id } = await ctx.params;
  if (!idSchema.safeParse(id).success) throw new HttpError(404);
  const c = await db.serviceCategory.findFirst({ where: { id, deletedAt: null } });
  if (!c) throw new HttpError(404);
  return c;
}

/** GET /api/admin/categories/:id — editor data. */
export const GET = route(async (_req, ctx) => {
  await requirePermission("read", "categories");
  const c = await load(ctx);
  const serviceCount = await db.service.count({ where: { categoryId: c.id, deletedAt: null } });
  return json({ ok: true, id: c.id, category: categoryEditorShape(c), serviceCount, updatedAt: c.updatedAt });
});

/**
 * PUT /api/admin/categories/:id — save. A slug change adds a 301 for the category page
 * (service pages live at /service/<slug>, so their URLs do not change).
 */
export const PUT = route(async (req, ctx) => {
  assertSameOrigin(req);
  const user = await requirePermission("update", "categories");
  const before = await load(ctx);
  const data = await readJson(req, categorySchema, { maxBytes: 128 * 1024 });
  if (needsPublish(before.status, data.status) && !can(user, "publish", "categories"))
    await denyAccess(user, { action: "publish", resource: "categories", message: "Only a publisher can change whether this category is live." });
  await assertSlugFree("serviceCategory", data.slug, before.id);
  const { content, refs } = categoryContentForSave(data.content);
  await assertMediaRefs([{ path: "imageId", id: data.imageId, kind: "image" }, ...refs]);
  const guide = sanitizeRichText(data.guide);
  const groupChanged = data.group !== before.group;
  const last = groupChanged
    ? await db.serviceCategory.aggregate({
        where: { group: data.group, deletedAt: null },
        _max: { order: true },
      })
    : null;

  let moved = false;
  await db.$transaction(async (tx) => {
    await tx.serviceCategory.update({
      where: { id: before.id },
      data: { ...data, guide, content, ...(groupChanged ? { order: (last._max.order ?? -1) + 1 } : {}) },
    });
    if (data.slug !== before.slug)
      moved = await recordRedirects(tx, [[categoryPath(before.slug), categoryPath(data.slug)]]);
    await saveRevision(
      { entity: "category", entityId: before.id, data: { ...data, guide, content }, authorId: user.id },
      tx,
    );
  });

  invalidateCatalogue({ categorySlugs: [before.slug, data.slug], redirects: moved });
  const diff = {};
  if (data.slug !== before.slug) diff.slug = [before.slug, data.slug];
  if (data.status !== before.status) diff.status = [before.status, data.status];
  await audit({
    actorId: user.id,
    action: "category.update",
    entity: "ServiceCategory",
    entityId: before.id,
    diff,
  });
  return json({ ok: true });
});

/** DELETE /api/admin/categories/:id — soft delete; refused while services still belong to it. */
export const DELETE = route(async (req, ctx) => {
  assertSameOrigin(req);
  const user = await requirePermission("delete", "categories");
  const c = await load(ctx);
  const count = await db.service.count({ where: { categoryId: c.id, deletedAt: null } });
  if (count)
    throw new HttpError(
      400,
      count === 1 ? "Move or delete its 1 service first." : `Move or delete its ${count} services first.`,
    );
  await db.serviceCategory.update({
    where: { id: c.id },
    data: { deletedAt: new Date(), status: "ARCHIVED", slug: retiredSlug(c.slug, c.id) },
  });
  invalidateCatalogue({ categorySlugs: [c.slug] });
  await audit({
    actorId: user.id,
    action: "category.delete",
    entity: "ServiceCategory",
    entityId: c.id,
    diff: { name: c.name },
  });
  return json({ ok: true });
});
