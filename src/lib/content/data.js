import "server-only";

import { cacheFailure, tag, TAGS, tagWithLife } from "@/lib/cache";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";

/** Public reads for journal posts and FAQs. Cached and tag-invalidated. */

const PUBLISHED = { status: "PUBLISHED", deletedAt: null };
const imageSelect = {
  select: { url: true, alt: true, width: true, height: true, focalX: true, focalY: true },
};

async function safe(label, fn, fallback) {
  try {
    return await fn();
  } catch (err) {
    logger.error("content.read_failed", { label, err });
    cacheFailure();
    return fallback;
  }
}

/* ---------------------------------------------------------------- FAQ */
export async function getFaqs() {
  "use cache";
  tag(TAGS.faqs);
  return safe(
    "faqs",
    () =>
      db.faq.findMany({
        where: { isVisible: true },
        orderBy: [{ order: "asc" }],
        select: { id: true, question: true, answer: true, topic: true },
      }),
    [],
  );
}

/* ---------------------------------------------------------------- insights */

export const POSTS_PER_PAGE = 9;
/** Published and due: a scheduled post has publishedAt in the future until its time comes. */
const livePost = () => ({ ...PUBLISHED, publishedAt: { lte: new Date() } });

/**
 * Published posts, newest first. Post reads are cached for about an hour (not "max") so a scheduled
 * post appears on its own within the hour after its publish time.
 */
export async function getPosts() {
  "use cache";
  tagWithLife("hours", TAGS.posts, TAGS.media);
  return safe(
    "posts",
    async () => {
      const rows = await db.post.findMany({
        where: livePost(),
        orderBy: { publishedAt: "desc" },
        select: {
          id: true,
          slug: true,
          title: true,
          excerpt: true,
          category: true,
          publishedAt: true,
          cover: imageSelect,
        },
      });
      return rows;
    },
    [],
  );
}

export async function getPost(slug) {
  "use cache";
  tagWithLife("hours", TAGS.posts, TAGS.post(slug), TAGS.media);
  return safe(
    "post",
    async () => {
      const p = await db.post.findFirst({
        where: { ...livePost(), slug },
        select: {
          id: true,
          slug: true,
          title: true,
          excerpt: true,
          body: true,
          category: true,
          publishedAt: true,
          updatedAt: true,
          seo: true,
          cover: imageSelect,
        },
      });
      if (!p) return null;
      const related = await db.post.findMany({
        where: { ...livePost(), id: { not: p.id } },
        orderBy: [{ publishedAt: "desc" }],
        take: 6,
        select: {
          id: true,
          slug: true,
          title: true,
          excerpt: true,
          category: true,
          publishedAt: true,
          cover: imageSelect,
        },
      });
      return { ...p, related };
    },
    null,
  );
}

export async function getPostSlugs() {
  return safe(
    "postSlugs",
    async () => {
      const rows = await db.post.findMany({ where: livePost(), select: { slug: true } });
      return rows.length ? rows.map((r) => r.slug) : ["how-to-read-a-coa"];
    },
    ["how-to-read-a-coa"],
  );
}
