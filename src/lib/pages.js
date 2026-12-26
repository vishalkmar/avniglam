import "server-only";

import { cacheFailure, tag, TAGS } from "@/lib/cache";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";
import { normaliseSection, SECTIONS } from "@/lib/sections/registry";
import { noDatabase, starterPage, starterPageSlugs } from "@/lib/starter";

/**
 * Page content (Page + Section rows). Public pages read the published version (cached by tag
 * "page:<slug>"); preview reads the unpublished draft (never cached, admin only — see lib/preview.js).
 */

function shapeSections(list) {
  // idx: the block's place in the full list (hidden ones included), so the visual editor can point at it.
  return list
    .map((s, idx) => ({ ...s, idx }))
    .filter((s) => Object.hasOwn(SECTIONS, s.type) && s.isVisible !== false)
    .map((s) => ({ id: s.id ?? `draft-${s.idx}`, type: s.type, data: normaliseSection(s.type, s.data), idx: s.idx }));
}

/** Published page or null (404). */
export async function getPublishedPage(slug) {
  "use cache";
  tag(TAGS.page(slug));
  if (noDatabase()) {
    cacheFailure();
    const p = starterPage(slug);
    return p && { id: `starter-${slug}`, slug, title: p.title, seo: p.seo, updatedAt: null, sections: shapeSections(p.sections) };
  }
  try {
    const page = await db.page.findFirst({
      where: { slug, status: "PUBLISHED", deletedAt: null },
      select: {
        id: true,
        slug: true,
        title: true,
        seo: true,
        style: true,
        updatedAt: true,
        sections: { orderBy: { order: "asc" } },
      },
    });
    if (!page) return null;
    return {
      id: page.id,
      slug: page.slug,
      title: page.title,
      seo: page.seo ?? {},
      style: page.style ?? null,
      updatedAt: page.updatedAt,
      sections: shapeSections(page.sections),
    };
  } catch (err) {
    logger.error("pages.read_failed", { slug, err });
    cacheFailure();
    return null;
  }
}

/** Draft (or live, if no draft) for preview. Call only after isPreview() is true. */
export async function getPreviewPage(slug) {
  const page = await db.page.findFirst({
    where: { slug, deletedAt: null },
    select: {
      id: true,
      slug: true,
      title: true,
      seo: true,
      style: true,
      draftData: true,
      updatedAt: true,
      sections: { orderBy: { order: "asc" } },
    },
  });
  if (!page) return null;
  const draft = page.draftData;
  return {
    id: page.id,
    slug: page.slug,
    title: draft?.title ?? page.title,
    seo: draft?.seo ?? page.seo ?? {},
    style: draft ? (draft.style ?? null) : (page.style ?? null),
    updatedAt: page.updatedAt,
    sections: shapeSections(draft?.sections ?? page.sections),
    isDraft: Boolean(draft),
  };
}

export { isNestedPageSlug, PAGE_SLUG } from "./pages-shared.js";
import { isNestedPageSlug, PAGE_SLUG } from "./pages-shared.js";

/**
 * Slugs of the published company pages served by the [page] route (home has its own route).
 * Build-time only; at least one slug is always returned because Cache Components requires it.
 */
/** Published legal pages ("privacy" for legal-privacy), for /legal/<name>. At least one is returned. */
export async function publishedLegalSlugs() {
  const fallback = ["privacy", "terms", "cancellation", "cookies"];
  if (noDatabase()) return fallback;
  try {
    const rows = await db.page.findMany({ where: { status: "PUBLISHED", deletedAt: null, slug: { startsWith: "legal-" } }, select: { slug: true } });
    const slugs = rows.map((r) => r.slug.slice(6)).filter((s) => PAGE_SLUG.test(s));
    return slugs.length ? slugs : fallback;
  } catch {
    return fallback;
  }
}

export async function publishedPageSlugs() {
  if (noDatabase()) return starterPageSlugs().filter((s) => !isNestedPageSlug(s));
  try {
    const pages = await db.page.findMany({
      where: { status: "PUBLISHED", deletedAt: null, kind: "PAGE", slug: { not: "home" } },
      select: { slug: true },
    });
    const slugs = pages.map((p) => p.slug).filter((s) => PAGE_SLUG.test(s) && !isNestedPageSlug(s));
    return slugs.length ? slugs : ["about"];
  } catch (err) {
    logger.warn("pages.slugs", { message: err.message });
    return ["about"];
  }
}

/**
 * The call-to-action band shown at the foot of the catalogue, FAQ and categories pages: the one on the
 * home page, so it is edited once (Admin > Pages > Home). Falls back to the section defaults.
 */
export async function getSharedCta() {
  const home = await getPublishedPage("home");
  return home?.sections.find((s) => s.type === "ctaBand")?.data ?? SECTIONS.ctaBand.defaults;
}
