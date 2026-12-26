import "server-only";

import { cacheFailure, tag, TAGS } from "@/lib/cache";
import { readCategoryContent } from "@/lib/catalogue/categoryContent";
import { readServiceContent } from "@/lib/catalogue/serviceContent";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";
import { noDatabase, starterCatalogue, starterCategory, starterService } from "@/lib/starter";

/**
 * Public service catalogue reads. Cached with 'use cache' and invalidated by admin saves through the
 * services / categories / redirects tags. Only PUBLISHED, non-deleted services in PUBLISHED,
 * non-deleted categories are ever returned.
 */

const PUBLISHED = { status: "PUBLISHED", deletedAt: null };
const LIVE_SERVICE = { ...PUBLISHED, category: PUBLISHED };

const imageSelect = {
  select: { url: true, alt: true, width: true, height: true, focalX: true, focalY: true },
};

/** What a service card needs. */
const cardSelect = {
  id: true,
  name: true,
  slug: true,
  summary: true,
  duration: true,
  priceFrom: true,
  showPrice: true,
  featured: true,
  isPackage: true,
  order: true,
  content: true, // only the custom badge reaches a card (see toCard)
  image: imageSelect,
  category: { select: { slug: true, name: true, group: true, order: true } },
  alsoIn: { where: PUBLISHED, select: { slug: true } },
};

/** `starter` is the built-in content shown while no database is connected at all (lib/starter.js). */
async function safe(label, fn, fallback, starter) {
  if (starter && noDatabase()) {
    cacheFailure();
    return starter();
  }
  try {
    return await fn();
  } catch (err) {
    logger.error("catalogue.read_failed", { label, err });
    cacheFailure();
    return fallback;
  }
}

const byOrderThenName = (a, b) => a.order - b.order || a.name.localeCompare(b.name);

/** A card plus every category it is listed in (home category first). */
const toCard = (s) => {
  const { alsoIn, content, ...rest } = s;
  const badge = readServiceContent(content).badge;
  return { ...rest, ...(badge ? { badge } : {}), categorySlugs: [s.category.slug, ...alsoIn.map((c) => c.slug)] };
};

/** Live services by slug, in the given order (chosen related services, services inside a package). */
async function cardsBySlugs(slugs, notId) {
  if (!slugs.length) return [];
  const rows = await db.service.findMany({ where: { ...LIVE_SERVICE, slug: { in: slugs }, id: { not: notId } }, select: cardSelect });
  const by = new Map(rows.map((r) => [r.slug, r]));
  return slugs.map((x) => by.get(x)).filter(Boolean).map(toCard);
}

/**
 * Every published category (group order) with its service count and a few service names, plus every
 * live service as a card. Feeds the services hub (search + filters), the home page and menus.
 */
export async function getCatalogue() {
  "use cache";
  tag(TAGS.services, TAGS.categories, TAGS.media);
  return safe(
    "catalogue",
    async () => {
      const [categories, services] = await Promise.all([
        db.serviceCategory.findMany({
          where: PUBLISHED,
          orderBy: [{ order: "asc" }, { name: "asc" }],
          select: { id: true, slug: true, name: true, group: true, tagline: true, intro: true, order: true, image: imageSelect },
        }),
        db.service.findMany({
          where: LIVE_SERVICE,
          orderBy: [{ category: { order: "asc" } }, { order: "asc" }, { name: "asc" }],
          select: cardSelect,
        }),
      ]);
      const cards = services.map(toCard);
      const withCounts = categories.map((c) => {
        const list = cards.filter((s) => s.categorySlugs.includes(c.slug));
        return { ...c, count: list.length, sample: list.slice(0, 4).map((s) => s.name) };
      });
      return { categories: withCounts, services: cards };
    },
    { categories: [], services: [] },
    starterCatalogue,
  );
}

/** One published category with all its services (home + linked) and related categories; null if not found. */
export async function getCategoryPage(slug) {
  "use cache";
  tag(TAGS.services, TAGS.categories, TAGS.media, TAGS.category(slug));
  return safe(
    "category",
    async () => {
      const category = await db.serviceCategory.findFirst({
        where: { ...PUBLISHED, slug },
        select: {
          id: true,
          slug: true,
          name: true,
          group: true,
          tagline: true,
          intro: true,
          guide: true,
          faqs: true,
          seo: true,
          content: true,
          image: imageSelect,
          services: { where: PUBLISHED, select: cardSelect },
          linked: { where: PUBLISHED, select: cardSelect },
        },
      });
      if (!category) return null;
      const services = [...category.services, ...category.linked.map((s) => ({ ...s, order: 1000 + s.order }))]
        .sort(byOrderThenName)
        .map(toCard);
      const related = await db.serviceCategory.findMany({
        where: { ...PUBLISHED, id: { not: category.id } },
        orderBy: [{ order: "asc" }],
        select: {
          slug: true,
          name: true,
          group: true,
          tagline: true,
          image: imageSelect,
          _count: { select: { services: { where: PUBLISHED } } },
        },
      });
      const sameGroup = related.filter((r) => r.group === category.group);
      const others = related.filter((r) => r.group !== category.group);
      const { services: _s, linked: _l, ...rest } = category;
      return {
        ...rest,
        faqs: Array.isArray(category.faqs) ? category.faqs : [],
        content: readCategoryContent(category.content),
        services,
        related: [...sameGroup, ...others].slice(0, 12),
      };
    },
    null,
    () => starterCategory(slug),
  );
}

/** Slugs to prerender at build time (at least one: Cache Components requires a non-empty list). */
export async function getCategorySlugs() {
  return safe(
    "categorySlugs",
    async () => {
      const rows = await db.serviceCategory.findMany({ where: PUBLISHED, select: { slug: true } });
      return rows.length ? rows.map((r) => r.slug) : ["facial"];
    },
    ["facial"],
    () => starterCatalogue().categories.map((c) => c.slug),
  );
}

/**
 * Where an old URL moved to (slug changes). Returns the target path or null. Cached so a static
 * route can call it; the admin invalidates the redirects tag on every change.
 */
export async function findRedirect(path) {
  "use cache";
  tag(TAGS.redirects);
  return safe(
    "redirect",
    async () => {
      const r = await db.redirect.findUnique({ where: { fromPath: path }, select: { toPath: true } });
      return r?.toPath ?? null;
    },
    null,
  );
}

const detailSelect = {
  ...cardSelect,
  description: true,
  benefits: true,
  includes: true,
  suitableFor: true,
  preparation: true,
  aftercare: true,
  priceNote: true,
  faqs: true,
  seo: true,
  updatedAt: true,
  gallery: { orderBy: { order: "asc" }, where: { media: { deletedAt: null } }, select: { media: imageSelect } },
  category: { select: { id: true, slug: true, name: true, group: true, status: true, deletedAt: true } },
};

/** One published service for its detail page, with related services; null when not live. */
export async function getServicePage(slug) {
  "use cache";
  tag(TAGS.services, TAGS.categories, TAGS.media, TAGS.service(slug));
  return safe(
    "service",
    async () => {
      const s = await db.service.findFirst({ where: { ...PUBLISHED, slug }, select: detailSelect });
      if (!s || s.category.status !== "PUBLISHED" || s.category.deletedAt) return null;
      const sameCategory = await db.service.findMany({
        where: {
          ...LIVE_SERVICE,
          id: { not: s.id },
          OR: [{ categoryId: s.category.id }, { alsoIn: { some: { id: s.category.id } } }],
        },
        orderBy: [{ featured: "desc" }, { order: "asc" }],
        take: 12,
        select: cardSelect,
      });
      let related = sameCategory;
      if (related.length < 4) {
        const more = await db.service.findMany({
          where: {
            ...PUBLISHED,
            id: { notIn: [s.id, ...related.map((r) => r.id)] },
            category: { ...PUBLISHED, group: s.category.group },
          },
          orderBy: [{ featured: "desc" }, { order: "asc" }],
          take: 12 - related.length,
          select: cardSelect,
        });
        related = [...related, ...more];
      }
      const content = readServiceContent(s.content);
      const chosen = content.relatedMode === "chosen" ? await cardsBySlugs(content.related, s.id) : [];
      return {
        ...s,
        content,
        badge: content.badge || undefined,
        categorySlugs: [s.category.slug, ...s.alsoIn.map((c) => c.slug)],
        faqs: Array.isArray(s.faqs) ? s.faqs : [],
        gallery: s.gallery.map((g) => g.media),
        related: chosen.length ? chosen : related.map(toCard),
        packageItems: await cardsBySlugs(content.packageItems, s.id),
      };
    },
    null,
    () => starterService(slug),
  );
}

/** Service slugs to prerender (at least one, as Cache Components requires). */
export async function getServiceSlugs() {
  return safe(
    "serviceSlugs",
    async () => {
      const rows = await db.service.findMany({ where: LIVE_SERVICE, select: { slug: true } });
      return rows.length ? rows.map((r) => r.slug) : ["basic-facial"];
    },
    ["basic-facial"],
    () => starterCatalogue().services.map((s) => s.slug),
  );
}

/** Short list for booking forms: every live service name grouped by category. */
export async function getServiceOptions() {
  "use cache";
  tag(TAGS.services, TAGS.categories);
  return safe(
    "serviceOptions",
    async () => {
      const rows = await db.service.findMany({
        where: LIVE_SERVICE,
        orderBy: [{ category: { order: "asc" } }, { order: "asc" }],
        select: { id: true, name: true, slug: true, category: { select: { name: true } } },
      });
      return rows.map((r) => ({ id: r.id, name: r.name, slug: r.slug, category: r.category.name }));
    },
    [],
    () => starterCatalogue().services.map((s) => ({ id: s.id, name: s.name, slug: s.slug, category: s.category.name })),
  );
}
