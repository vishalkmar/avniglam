import "server-only";

import { cacheFailure, tag, TAGS, tagWithLife } from "@/lib/cache";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";

/**
 * Cached data for data-driven sections (popular services, packages, testimonials, gallery, journal).
 * Every reader returns [] if the database is unreachable, so the section simply hides instead of
 * breaking the page.
 */

async function safe(label, fn, fallback) {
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
      // One from each category in turn, so the row shows the whole range and not five facials.
      const lanes = [...Map.groupBy(rows, (r) => r.category.slug).values()];
      const out = [];
      for (let i = 0; out.length < Math.min(limit, rows.length); i++) for (const l of lanes) if (l[i] && out.length < limit) out.push(l[i]);
      return out;
    },
    [],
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
  );
}

export async function getTestimonials() {
  "use cache";
  tag(TAGS.testimonials);
  return safe(
    "testimonials",
    () =>
      db.testimonial.findMany({
        where: { isVisible: true },
        orderBy: { order: "asc" },
        take: 6,
        select: { id: true, quote: true, name: true, role: true, company: true, city: true },
      }),
    [],
  );
}

export async function getLatestPosts(limit = 3) {
  "use cache";
  tagWithLife("hours", TAGS.posts, TAGS.media); // scheduled posts appear within the hour

  return safe(
    "posts",
    () =>
      db.post.findMany({
        where: { ...PUBLISHED, publishedAt: { lte: new Date() } },
        orderBy: { publishedAt: "desc" },
        take: limit,
        select: {
          id: true,
          slug: true,
          title: true,
          excerpt: true,
          category: true,
          publishedAt: true,
          cover: { select: { url: true, alt: true, width: true, height: true, focalX: true, focalY: true } },
        },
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
