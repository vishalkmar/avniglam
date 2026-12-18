import { invalidateCatalogue } from "@/lib/admin/catalogue";
import { audit } from "@/lib/audit";
import { requirePermission } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { assertSameOrigin, HttpError, json, readJson, route } from "@/lib/http";
import { reorderSchema } from "@/lib/validation/catalogue";

/**
 * PUT /api/admin/categories/reorder { ids } — new order within ONE group (the admin reorders one
 * group at a time). Every live category of that group must be listed exactly once.
 */
export const PUT = route(async (req) => {
  assertSameOrigin(req);
  const user = await requirePermission("update", "categories");
  const { ids } = await readJson(req, reorderSchema);
  if (new Set(ids).size !== ids.length) throw new HttpError(400, "A category is listed twice.");
  const rows = await db.serviceCategory.findMany({
    where: { id: { in: ids }, deletedAt: null },
    select: { id: true, group: true },
  });
  const groups = new Set(rows.map((r) => r.group));
  if (rows.length !== ids.length || groups.size !== 1)
    throw new HttpError(400, "Reorder one group at a time.");
  const all = await db.serviceCategory.count({ where: { group: rows[0].group, deletedAt: null } });
  if (all !== ids.length) throw new HttpError(400, "The list is out of date. Reload and try again.");

  await db.$transaction(
    ids.map((id, order) => db.serviceCategory.update({ where: { id }, data: { order } })),
  );
  invalidateCatalogue();
  await audit({
    actorId: user.id,
    action: "category.reorder",
    entity: "ServiceCategory",
    entityId: rows[0].group,
    diff: { count: ids.length },
  });
  return json({ ok: true });
});
