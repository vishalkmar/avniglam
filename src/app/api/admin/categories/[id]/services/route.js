import { z } from "zod";

import { invalidateCatalogue, recordRedirects, retiredSlug, servicePath } from "@/lib/admin/catalogue";
import { audit } from "@/lib/audit";
import { requirePermission } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { assertSameOrigin, HttpError, json, readJson, route } from "@/lib/http";
import { idSchema } from "@/lib/validation/auth";

/**
 * A category's Services tab (Admin > Categories > a category):
 * GET  — services whose home is this category (in order), services also shown here, and the rest to add.
 * POST { action } — "order" (ids in the new order), "link"/"unlink" (also show another category's service
 * here), "move" (send its own services to another category) and "trash" (its own services to the Trash,
 * used before deleting the category; their pages redirect to /services).
 */

const row = { id: true, name: true, slug: true, status: true, order: true, category: { select: { id: true, name: true, slug: true } } };

async function load(ctx) {
  const { id } = await ctx.params;
  if (!idSchema.safeParse(id).success) throw new HttpError(404);
  const c = await db.serviceCategory.findFirst({ where: { id, deletedAt: null }, select: { id: true, slug: true, name: true } });
  if (!c) throw new HttpError(404);
  return c;
}

export const GET = route(async (_req, ctx) => {
  await requirePermission("read", "categories");
  const c = await load(ctx);
  const [own, linked, rest, categories] = await Promise.all([
    db.service.findMany({ where: { categoryId: c.id, deletedAt: null }, orderBy: [{ order: "asc" }, { name: "asc" }], select: row }),
    db.service.findMany({ where: { alsoIn: { some: { id: c.id } }, deletedAt: null }, orderBy: { name: "asc" }, select: row }),
    db.service.findMany({ where: { categoryId: { not: c.id }, alsoIn: { none: { id: c.id } }, deletedAt: null }, orderBy: { name: "asc" }, select: row }),
    db.serviceCategory.findMany({ where: { deletedAt: null, id: { not: c.id } }, orderBy: [{ group: "asc" }, { order: "asc" }], select: { id: true, name: true } }),
  ]);
  return json({ ok: true, own, linked, rest, categories });
});

const ids = z.array(idSchema).min(1).max(300);
const actionSchema = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("order"), ids }),
  z.strictObject({ action: z.literal("link"), serviceId: idSchema }),
  z.strictObject({ action: z.literal("unlink"), serviceId: idSchema }),
  z.strictObject({ action: z.literal("move"), ids, to: idSchema }),
  z.strictObject({ action: z.literal("trash"), ids }),
]);

export const POST = route(async (req, ctx) => {
  assertSameOrigin(req);
  const user = await requirePermission("update", "services");
  const c = await load(ctx);
  const body = await readJson(req, actionSchema);
  if (body.action === "trash") await requirePermission("delete", "services");
  const ownIds = new Set((await db.service.findMany({ where: { categoryId: c.id, deletedAt: null }, select: { id: true } })).map((s) => s.id));
  const touched = { serviceSlugs: [], categorySlugs: [c.slug], redirects: false };

  if (body.action === "order") {
    if (body.ids.some((i) => !ownIds.has(i))) throw new HttpError(400, "Only this category's own services can be ordered here.");
    await db.$transaction(body.ids.map((id, order) => db.service.update({ where: { id }, data: { order } })));
  }

  if (body.action === "link" || body.action === "unlink") {
    const s = await db.service.findFirst({ where: { id: body.serviceId, deletedAt: null }, select: { id: true, slug: true, categoryId: true } });
    if (!s) throw new HttpError(404, "That service was not found.");
    if (s.categoryId === c.id) throw new HttpError(400, "This is the service's own category. Move it to another category instead.");
    await db.service.update({ where: { id: s.id }, data: { alsoIn: body.action === "link" ? { connect: { id: c.id } } : { disconnect: { id: c.id } } } });
    touched.serviceSlugs.push(s.slug);
  }

  if (body.action === "move") {
    if (body.to === c.id) throw new HttpError(400, "Choose another category.");
    if (body.ids.some((i) => !ownIds.has(i))) throw new HttpError(400, "Only this category's own services can be moved.");
    const to = await db.serviceCategory.findFirst({ where: { id: body.to, deletedAt: null }, select: { id: true, slug: true } });
    if (!to) throw new HttpError(404, "That category was not found.");
    const last = await db.service.aggregate({ where: { categoryId: to.id, deletedAt: null }, _max: { order: true } });
    const moving = await db.service.findMany({ where: { id: { in: body.ids } }, select: { id: true, slug: true } });
    await db.$transaction(
      moving.map((s, i) =>
        // A service listed in both keeps one entry: its new home.
        db.service.update({ where: { id: s.id }, data: { categoryId: to.id, order: (last._max.order ?? -1) + 1 + i, alsoIn: { disconnect: { id: to.id } } } }),
      ),
    );
    touched.categorySlugs.push(to.slug);
    touched.serviceSlugs.push(...moving.map((s) => s.slug));
  }

  if (body.action === "trash") {
    if (body.ids.some((i) => !ownIds.has(i))) throw new HttpError(400, "Only this category's own services can be deleted here.");
    const list = await db.service.findMany({ where: { id: { in: body.ids } }, select: { id: true, slug: true, status: true } });
    await db.$transaction(async (tx) => {
      for (const s of list) {
        await tx.service.update({ where: { id: s.id }, data: { deletedAt: new Date(), status: "ARCHIVED", featured: false, slug: retiredSlug(s.slug, s.id) } });
        if (s.status === "PUBLISHED") await recordRedirects(tx, [[servicePath(s.slug), "/services"]]);
      }
    });
    touched.serviceSlugs.push(...list.map((s) => s.slug));
    touched.redirects = list.some((s) => s.status === "PUBLISHED");
  }

  invalidateCatalogue(touched);
  await audit({ actorId: user.id, action: `category.services_${body.action}`, entity: "ServiceCategory", entityId: c.id, diff: { ...body, action: undefined } });
  return json({ ok: true });
});
