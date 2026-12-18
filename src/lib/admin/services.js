import "server-only";

import { audit } from "@/lib/audit";
import { can } from "@/lib/auth/permissions";
import { db } from "@/lib/db";
import { HttpError } from "@/lib/http";
import { saveRevision } from "@/lib/revisions";

import {
  assertServiceMedia,
  assertSlugFree,
  categoryPath,
  invalidateCatalogue,
  needsPublish,
  recordRedirects,
  retiredSlug,
  serviceColumns,
  serviceEditorInclude,
  serviceEditorShape,
  servicePath,
  writeServiceLinks,
} from "./catalogue";

/** Columns shown in the admin services table. */
export const SERVICE_LIST_SELECT = {
  id: true,
  name: true,
  slug: true,
  priceFrom: true,
  duration: true,
  status: true,
  featured: true,
  isPackage: true,
  updatedAt: true,
  category: { select: { id: true, name: true, slug: true, group: true } },
};

async function liveCategories(mainId, extraIds) {
  const ids = [...new Set([mainId, ...extraIds])];
  const rows = await db.serviceCategory.findMany({
    where: { id: { in: ids }, deletedAt: null },
    select: { id: true, slug: true },
  });
  const main = rows.find((r) => r.id === mainId);
  if (!main)
    throw new HttpError(400, "Please check the highlighted fields.", {
      body: { fields: { categoryId: "Choose a category." } },
    });
  if (rows.length !== ids.length)
    throw new HttpError(400, "Please check the highlighted fields.", {
      body: { fields: { alsoIn: "One of the extra categories was deleted. Remove it and save again." } },
    });
  return { main, all: rows };
}

export async function loadService(id) {
  return db.service.findFirst({ where: { id, deletedAt: null }, include: serviceEditorInclude });
}

/**
 * Create (before = null) or update a service from validated form data. Handles the publish
 * permission, slug conflicts, media checks, gallery and extra categories, 301s for changed URLs,
 * revision, cache invalidation and the audit log. Returns the service id.
 */
export async function saveService({ user, before, data, note = null, auditAction }) {
  if (needsPublish(before?.status ?? null, data.status) && !can(user, "publish", "services")) {
    throw new HttpError(
      403,
      before
        ? "Only a publisher can change whether this service is live."
        : "You can save it as a draft; publishing needs a publisher.",
    );
  }
  await assertSlugFree("service", data.slug, before?.id ?? null);
  const { main, all } = await liveCategories(data.categoryId, data.alsoIn);
  await assertServiceMedia(data);

  const columns = serviceColumns(data);
  const becomesLive = data.status === "PUBLISHED" && before?.status !== "PUBLISHED";
  let moved = false;

  const id = await db.$transaction(async (tx) => {
    let serviceId;
    if (before) {
      await tx.service.update({
        where: { id: before.id },
        data: { ...columns, ...(becomesLive ? { publishedAt: new Date() } : {}) },
      });
      serviceId = before.id;
      if (before.slug !== data.slug)
        moved = await recordRedirects(tx, [[servicePath(before.slug), servicePath(data.slug)]]);
    } else {
      const last = await tx.service.aggregate({
        where: { categoryId: main.id, deletedAt: null },
        _max: { order: true },
      });
      const created = await tx.service.create({
        data: { ...columns, order: (last._max.order ?? -1) + 1, publishedAt: becomesLive ? new Date() : null },
      });
      serviceId = created.id;
    }
    await writeServiceLinks(tx, serviceId, data);
    await saveRevision({ entity: "service", entityId: serviceId, data, authorId: user.id, note }, tx);
    return serviceId;
  });

  invalidateCatalogue({
    serviceSlugs: [data.slug, ...(before ? [before.slug] : [])],
    categorySlugs: [
      ...all.map((c) => c.slug),
      ...(before ? [before.category.slug, ...(before.alsoIn ?? []).map((c) => c.slug)] : []),
    ],
    redirects: moved,
  });
  const diff = { name: data.name, status: data.status };
  if (before && before.slug !== data.slug) diff.slug = [before.slug, data.slug];
  if (before && before.categoryId !== data.categoryId) diff.category = [before.category.slug, main.slug];
  if (before && before.priceFrom !== data.priceFrom) diff.priceFrom = [before.priceFrom, data.priceFrom];
  await audit({
    actorId: user.id,
    action: auditAction ?? (before ? "service.update" : "service.create"),
    entity: "Service",
    entityId: id,
    diff,
  });
  return id;
}

/** Soft delete: frees the slug and sends the old URL to its category page (keeps links working). */
export async function deleteService({ user, service }) {
  await db.$transaction(async (tx) => {
    await tx.service.update({
      where: { id: service.id },
      data: {
        deletedAt: new Date(),
        status: "ARCHIVED",
        featured: false,
        slug: retiredSlug(service.slug, service.id),
      },
    });
    if (service.status === "PUBLISHED")
      await recordRedirects(tx, [[servicePath(service.slug), categoryPath(service.category.slug)]]);
  });
  invalidateCatalogue({
    serviceSlugs: [service.slug],
    categorySlugs: [service.category.slug, ...(service.alsoIn ?? []).map((c) => c.slug)],
    redirects: service.status === "PUBLISHED",
  });
  await audit({
    actorId: user.id,
    action: "service.delete",
    entity: "Service",
    entityId: service.id,
    diff: { name: service.name },
  });
}

/** First free "<slug>-copy", "<slug>-copy-2", ... */
export async function freeCopySlug(slug) {
  const stem = `${slug.slice(0, 70)}-copy`;
  const taken = new Set(
    (await db.service.findMany({ where: { slug: { startsWith: stem } }, select: { slug: true } })).map(
      (p) => p.slug,
    ),
  );
  if (!taken.has(stem)) return stem;
  for (let n = 2; n < 1000; n++) if (!taken.has(`${stem}-${n}`)) return `${stem}-${n}`;
  throw new HttpError(400, "Too many copies of this service.");
}

/** Duplicate: a draft copy with the same details and images. */
export async function duplicateService({ user, service }) {
  const data = serviceEditorShape(service);
  const copy = {
    ...data,
    name: `${data.name} (copy)`.slice(0, 120),
    slug: await freeCopySlug(service.slug),
    status: "DRAFT",
    featured: false,
  };
  return saveService({
    user,
    before: null,
    data: copy,
    note: `Copied from ${service.slug}`,
    auditAction: "service.duplicate",
  });
}
