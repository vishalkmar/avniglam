import "server-only";

import { cacheLife, cacheTag, revalidateTag } from "next/cache";

import { logger } from "@/lib/logger";

/**
 * Cache tags for everything the public site reads (Architecture.md §9).
 * Admin saves call invalidate(...) so the next visitor gets fresh data — no redeploy needed.
 */
export const TAGS = {
  settings: "settings",
  setting: (key) => `setting:${key}`,
  theme: "theme",
  menu: "menu",
  menuAt: (location) => `menu:${location}`,
  media: "media",
  mediaItem: (id) => `media:${id}`,
  page: (slug) => `page:${slug}`,
  services: "services",
  service: (slug) => `service:${slug}`,
  categories: "categories",
  category: (slug) => `category:${slug}`,
  redirects: "redirects",
  posts: "posts",
  post: (slug) => `post:${slug}`,
  faqs: "faqs",
  testimonials: "testimonials",
  gallery: "gallery",
  pages: "pages", // any page published or unpublished (sitemap)
  siteTexts: "siteTexts",
};

/** Tag the current 'use cache' scope. Outside Next (unit tests) this is a no-op. */
export function tag(...tags) {
  try {
    cacheTag(...tags);
    cacheLife("max");
  } catch {
    /* not inside a cache scope (tests) */
  }
}

/**
 * Call in the catch block of a cached read that returned a fallback (database unreachable). The shortest
 * cacheLife wins, so the empty result is retried after a few seconds instead of being kept like real data.
 */
export function cacheFailure() {
  try {
    cacheLife({ stale: 30, revalidate: 5, expire: 3600 });
  } catch {
    /* not inside a cache scope (tests) */
  }
}

/** Like tag(), with a shorter life (e.g. "hours") for data that changes with the clock (scheduled posts). */
export function tagWithLife(profile, ...tags) {
  try {
    cacheTag(...tags);
    cacheLife(profile);
  } catch {
    /* not inside a cache scope (tests) */
  }
}

/** Expire tags immediately (`expire: 0`): the next request rebuilds instead of serving stale data. */
export function invalidate(...tags) {
  for (const t of tags) {
    try {
      revalidateTag(t, { expire: 0 });
    } catch (err) {
      if (process.env.NODE_ENV !== "test") logger.warn("cache.invalidate_failed", { tag: t, err });
    }
  }
}
