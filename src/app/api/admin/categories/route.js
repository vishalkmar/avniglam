import { assertMediaRefs, assertSlugFree, categoryContentForSave, invalidateCatalogue } from "@/lib/admin/catalogue";
import { audit } from "@/lib/audit";
import { denyAccess, requirePermission } from "@/lib/auth/guard";
import { can } from "@/lib/auth/permissions";
import { db } from "@/lib/db";
import { assertSameOrigin, json, readJson, route } from "@/lib/http";
import { saveRevision } from "@/lib/revisions";
import { sanitizeRichText } from "@/lib/security/sanitize";
import { categorySchema } from "@/lib/validation/catalogue";

/** GET /api/admin/categories — every category (drafts included) in group order, with service counts. */
export const GET = route(async () => {
  await requirePermission("read", "categories");
  const rows = await db.serviceCategory.findMany({
    where: { deletedAt: null },
    orderBy: [{ group: "asc" }, { order: "asc" }, { name: "asc" }],
    select: {
      id: true,
      slug: true,
      name: true,
      group: true,
      status: true,
      order: true,
      updatedAt: true,
      image: { select: { url: true } },
      _count: { select: { services: { where: { deletedAt: null } } } },
    },
  });
  return json({
    ok: true,
    categories: rows.map(({ _count, image, ...c }) => ({
      ...c,
      serviceCount: _count.services,
      thumb: image?.url ? image.url.replace("/image/upload/", "/image/upload/f_auto,q_auto,c_fill,w_96,h_96/") : null,
    })),
  });
});

/** POST /api/admin/categories — create a category (publishing it needs the publish permission). */
export const POST = route(async (req) => {
  assertSameOrigin(req);
  const user = await requirePermission("create", "categories");
  const data = await readJson(req, categorySchema, { maxBytes: 128 * 1024 });
  if (data.status === "PUBLISHED" && !can(user, "publish", "categories"))
    await denyAccess(user, { action: "publish", resource: "categories", message: "You can save it as a draft; publishing needs a publisher." });
  await assertSlugFree("serviceCategory", data.slug);
  const { content, refs } = categoryContentForSave(data.content);
  await assertMediaRefs([{ path: "imageId", id: data.imageId, kind: "image" }, ...refs]);
  const last = await db.serviceCategory.aggregate({
    where: { group: data.group, deletedAt: null },
    _max: { order: true },
  });

  const category = await db.$transaction(async (tx) => {
    const c = await tx.serviceCategory.create({
      data: { ...data, content, guide: sanitizeRichText(data.guide), order: (last._max.order ?? -1) + 1 },
    });
    await saveRevision(
      {
        entity: "category",
        entityId: c.id,
        data: { ...data, guide: c.guide },
        authorId: user.id,
        note: "Created",
      },
      tx,
    );
    return c;
  });
  invalidateCatalogue({ categorySlugs: [category.slug] });
  await audit({
    actorId: user.id,
    action: "category.create",
    entity: "ServiceCategory",
    entityId: category.id,
    diff: { name: category.name, status: category.status },
  });
  return json({ ok: true, id: category.id }, { status: 201 });
});
