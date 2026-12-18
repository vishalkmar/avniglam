import { containsAny, enumFilter, listResponse, parseListQuery } from "@/lib/admin/listQuery";
import { saveService, SERVICE_LIST_SELECT } from "@/lib/admin/services";
import { requirePermission } from "@/lib/auth/guard";
import { GROUP_KEYS } from "@/lib/catalogue/groups";
import { db } from "@/lib/db";
import { assertSameOrigin, json, readJson, route } from "@/lib/http";
import { idSchema } from "@/lib/validation/auth";
import { serviceSchema, STATUSES } from "@/lib/validation/catalogue";

/** GET /api/admin/services — table with search (name, slug) and category/group/status/popular filters. */
export const GET = route(async (req) => {
  await requirePermission("read", "services");
  const q = parseListQuery(new URL(req.url).searchParams, {
    sortable: ["name", "updatedAt", "status", "priceFrom"],
    defaultSort: ["updatedAt", "desc"],
    search: containsAny(["name", "slug", "summary"]),
    filters: {
      category: (v) =>
        idSchema.safeParse(v).success ? { OR: [{ categoryId: v }, { alsoIn: { some: { id: v } } }] } : null,
      group: (v) => (GROUP_KEYS.includes(v) ? { category: { group: v } } : null),
      status: enumFilter("status", STATUSES),
      featured: (v) => (v === "yes" ? { featured: true } : v === "no" ? { featured: false } : null),
      package: (v) => (v === "yes" ? { isPackage: true } : v === "no" ? { isPackage: false } : null),
    },
  });
  const where = { AND: [{ deletedAt: null }, q.where] };
  const [rows, total] = await Promise.all([
    db.service.findMany({ where, orderBy: q.orderBy, skip: q.skip, take: q.take, select: SERVICE_LIST_SELECT }),
    db.service.count({ where }),
  ]);
  return json(listResponse({ rows, total, page: q.page, pageSize: q.pageSize }));
});

/** POST /api/admin/services — create. */
export const POST = route(async (req) => {
  assertSameOrigin(req);
  const user = await requirePermission("create", "services");
  const data = await readJson(req, serviceSchema, { maxBytes: 128 * 1024 });
  const id = await saveService({ user, before: null, data, note: "Created" });
  return json({ ok: true, id }, { status: 201 });
});
