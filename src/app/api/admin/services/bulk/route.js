import { z } from "zod";

import { invalidateCatalogue } from "@/lib/admin/catalogue";
import { deleteService, loadService } from "@/lib/admin/services";
import { audit } from "@/lib/audit";
import { requirePermission } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { assertSameOrigin, json, readJson, route } from "@/lib/http";
import { idSchema } from "@/lib/validation/auth";

const bulkSchema = z.strictObject({
  ids: z.array(idSchema).min(1).max(200),
  action: z.enum(["publish", "draft", "popular", "notPopular", "delete"]),
});

/**
 * POST /api/admin/services/bulk { ids, action } — the services table's bulk actions: publish, back to draft,
 * mark or unmark popular, delete (to the Trash; old addresses lead to their category).
 */
export const POST = route(async (req) => {
  assertSameOrigin(req);
  await requirePermission("update", "services");
  const { ids, action } = await readJson(req, bulkSchema);
  const need = action === "publish" || action === "draft" ? "publish" : action === "delete" ? "delete" : "update";
  const user = await requirePermission(need, "services");
  const rows = await db.service.findMany({ where: { id: { in: ids }, deletedAt: null }, select: { id: true, slug: true, status: true, category: { select: { slug: true } }, alsoIn: { select: { slug: true } } } });

  if (action === "delete") {
    for (const r of rows) await deleteService({ user, service: await loadService(r.id) });
  } else {
    const now = new Date();
    await db.$transaction(
      rows.map((r) =>
        db.service.update({
          where: { id: r.id },
          data:
            action === "publish"
              ? { status: "PUBLISHED", ...(r.status !== "PUBLISHED" ? { publishedAt: now } : {}) }
              : action === "draft"
                ? { status: "DRAFT" }
                : { featured: action === "popular" },
        }),
      ),
    );
    invalidateCatalogue({ serviceSlugs: rows.map((r) => r.slug), categorySlugs: [...new Set(rows.flatMap((r) => [r.category.slug, ...r.alsoIn.map((c) => c.slug)]))] });
    await audit({ actorId: user.id, action: `service.bulk_${action}`, entity: "Service", diff: { count: rows.length, slugs: rows.map((r) => r.slug).slice(0, 50) } });
  }
  return json({ ok: true, count: rows.length });
});
