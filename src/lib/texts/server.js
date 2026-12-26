import "server-only";

import { cacheFailure, tag, TAGS } from "@/lib/cache";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";
import { noDatabase } from "@/lib/starter";

import { makeT, TEXT_DEFAULTS } from "./defaults";

/** The owner's changed site texts ({ key: value }), cached until a text is saved. */
export async function getSiteTexts() {
  "use cache";
  tag(TAGS.siteTexts);
  if (noDatabase()) return {};
  try {
    const rows = await db.siteText.findMany({ select: { key: true, value: true } });
    return Object.fromEntries(rows.filter((r) => Object.hasOwn(TEXT_DEFAULTS, r.key)).map((r) => [r.key, r.value]));
  } catch (err) {
    logger.error("site_texts.read_failed", { err });
    cacheFailure();
    return {};
  }
}

/** For server components: const t = await getT(); t("btn.bookNow"). */
export async function getT() {
  return makeT(await getSiteTexts());
}
