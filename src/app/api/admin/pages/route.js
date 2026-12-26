import { audit } from "@/lib/audit";
import { requirePermission } from "@/lib/auth/guard";
import { invalidate, TAGS } from "@/lib/cache";
import { db } from "@/lib/db";
import { assertSameOrigin, HttpError, json, readJson, route } from "@/lib/http";
import { pagePublicPath } from "@/lib/pagePath";
import { normaliseSection, SECTIONS } from "@/lib/sections/registry";
import { MENU_LOCATIONS } from "@/lib/settings/menus";
import { pageCreateSchema } from "@/lib/validation/pageAdmin";

/** GET /api/admin/pages — all managed pages with publish state. */
export const GET = route(async () => {
  await requirePermission("read", "pages");
  const pages = await db.page.findMany({
    where: { deletedAt: null },
    orderBy: { slug: "asc" },
    select: {
      id: true,
      slug: true,
      title: true,
      status: true,
      publishedAt: true,
      updatedAt: true,
      draftAt: true,
      _count: { select: { sections: true } },
    },
  });
  return json({
    ok: true,
    pages: pages.map((p) => ({
      ...p,
      sectionCount: p._count.sections,
      hasDraft: Boolean(p.draftAt),
      _count: undefined,
    })),
  });
});

/**
 * POST /api/admin/pages { title, slug, from: "blank" | pageId, addToMenu } — a new page, unpublished.
 * "blank" starts with a page header and a text block; a page id copies that page's sections and style.
 * The page goes live only when published from the editor.
 */
export const POST = route(async (req) => {
  assertSameOrigin(req);
  const user = await requirePermission("create", "pages");
  const { title, slug, from, addToMenu } = await readJson(req, pageCreateSchema);
  if (await db.page.findUnique({ where: { slug }, select: { id: true } }))
    throw new HttpError(400, "A page already uses this address.", { body: { fields: { slug: "Already used." } } });

  let sections;
  let style = null;
  if (from === "blank") {
    sections = [
      { type: "pageHero", data: { ...normaliseSection("pageHero", null), eyebrow: "", title, intro: "" } },
      { type: "richText", data: { ...SECTIONS.richText.defaults, html: "<p>Write the page text here.</p>" } },
    ];
  } else {
    const source = await db.page.findFirst({ where: { id: from, deletedAt: null, kind: "PAGE" }, include: { sections: { orderBy: { order: "asc" } } } });
    if (!source) throw new HttpError(404, "The page to copy was not found.");
    sections = source.sections.map((s) => ({ type: s.type, data: s.data, isVisible: s.isVisible }));
    style = source.style ?? null;
  }

  const page = await db.$transaction(async (tx) => {
    const p = await tx.page.create({
      data: {
        slug,
        title,
        status: "DRAFT",
        seo: { title: "", description: "", noindex: false },
        ...(style ? { style } : {}),
        sections: { create: sections.map((s, order) => ({ type: s.type, order, data: s.data, isVisible: s.isVisible ?? true })) },
      },
      select: { id: true, slug: true },
    });
    if (addToMenu) {
      const count = await tx.menuItem.count({ where: { location: "HEADER", parentId: null } });
      if (count < MENU_LOCATIONS.HEADER.maxItems)
        await tx.menuItem.create({ data: { location: "HEADER", label: title.slice(0, 60), href: pagePublicPath(slug), order: count, isVisible: false } });
    }
    return p;
  });
  invalidate(TAGS.pages, TAGS.menu);
  await audit({ actorId: user.id, action: "page.create", entity: "Page", entityId: page.id, diff: { slug, from } });
  return json({ ok: true, id: page.id }, { status: 201 });
});
