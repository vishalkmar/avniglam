import "server-only";

import { cacheFailure, tag, TAGS } from "@/lib/cache";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";

/** Public reads for the FAQ. Cached and tag-invalidated. */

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
