import "server-only";

import { cacheFailure, tag, TAGS, tagWithLife } from "@/lib/cache";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";
import { noDatabase, starterCatalogue } from "@/lib/starter";

/**
 * Cached data for data-driven sections (popular services, packages, testimonials, gallery).
 * Every reader returns [] if the database is unreachable, so the section simply hides instead of
 * breaking the page.
 */

async function safe(label, fn, fallback, starter) {
  if (starter && noDatabase()) {
    cacheFailure();
    return starter();
  }
  try {
    return await fn();
  } catch (err) {
    logger.error("sections.data_failed", { label, err });
    cacheFailure();
    return fallback;
  }
}

const PUBLISHED = { status: "PUBLISHED", deletedAt: null };

const cardSelect = {
  id: true,
  name: true,
  slug: true,
  summary: true,
  duration: true,
  priceFrom: true,
  showPrice: true,
  isPackage: true,
  category: { select: { slug: true, name: true, group: true } },
  image: { select: { url: true, alt: true, width: true, height: true, focalX: true, focalY: true } },
};

/** One from each category in turn, so the row shows the whole range and not five facials. */
function mixCategories(rows, limit) {
  const lanes = [...Map.groupBy(rows, (r) => r.category.slug).values()];
  const out = [];
  for (let i = 0; out.length < Math.min(limit, rows.length); i++) for (const l of lanes) if (l[i] && out.length < limit) out.push(l[i]);
  return out;
}

/** Services marked "Popular" (home page, services hub). */
export async function getFeaturedServices(limit = 8) {
  "use cache";
  tag(TAGS.services, TAGS.categories, TAGS.media);
  return safe(
    "featured",
    async () => {
      const rows = await db.service.findMany({
        where: { ...PUBLISHED, featured: true, isPackage: false, category: PUBLISHED },
        orderBy: [{ category: { order: "asc" } }, { order: "asc" }],
        select: cardSelect,
      });
      return mixCategories(rows, limit);
    },
    [],
    () => mixCategories(starterCatalogue().services.filter((s) => s.featured && !s.isPackage), limit),
  );
}

/** Services chosen by hand, in the chosen order (home sections with "The ones I choose"). */
export async function getServicesBySlugs(slugs = [], { withIncludes = false } = {}) {
  "use cache";
  tag(TAGS.services, TAGS.categories, TAGS.media);
  const order = (rows) => slugs.map((s) => rows.find((r) => r.slug === s)).filter(Boolean);
  if (!slugs.length) return [];
  return safe(
    "chosen",
    async () =>
      order(
        await db.service.findMany({
          where: { ...PUBLISHED, slug: { in: slugs }, category: PUBLISHED },
          select: withIncludes ? { ...cardSelect, includes: true } : cardSelect,
        }),
      ),
    [],
    () => order(starterCatalogue().services),
  );
}

/** Services marked "Package" (featured packages section). Popular packages first. */
export async function getPackages(limit = 6) {
  "use cache";
  tag(TAGS.services, TAGS.categories, TAGS.media);
  return safe(
    "packages",
    () =>
      db.service.findMany({
        where: { ...PUBLISHED, isPackage: true, category: PUBLISHED },
        orderBy: [{ featured: "desc" }, { priceFrom: "desc" }],
        take: limit,
        select: { ...cardSelect, includes: true },
      }),
    [],
    () =>
      starterCatalogue()
        .services.filter((s) => s.isPackage)
        .sort((a, b) => b.featured - a.featured || b.priceFrom - a.priceFrom)
        .slice(0, limit),
  );
}

export async function getTestimonials(limit = 6) {
  "use cache";
  tag(TAGS.testimonials);
  return safe(
    "testimonials",
    () =>
      db.testimonial.findMany({
        where: { isVisible: true },
        orderBy: { order: "asc" },
        take: Math.min(12, Math.max(1, limit)),
        select: { id: true, quote: true, name: true, role: true, company: true, city: true },
      }),
    [],
  );
}

export async function getGalleryItems() {
  "use cache";
  tag(TAGS.gallery, TAGS.media);
  return safe(
    "gallery",
    () =>
      db.galleryItem.findMany({
        where: { isVisible: true, media: { deletedAt: null } },
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          caption: true,
          category: true,
          media: { select: { url: true, alt: true, width: true, height: true, focalX: true, focalY: true } },
        },
      }),
    [],
  );
}
