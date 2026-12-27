import { siteUrl } from "@/lib/env";
import { logger } from "@/lib/logger";

/**
 * IndexNow (https://www.indexnow.org): tells Bing, Yandex, Seznam and Naver at once that pages changed.
 * The key is public by design; it is also served at /<key>.txt (public/). Only the live production site
 * on its real domain submits, and a failure is logged, never thrown (a save must not fail because of it).
 */
export const INDEXNOW_KEY = "ddee49da178a33ab3146770631826fc2";

export function indexNowEnabled() {
  const host = new URL(siteUrl()).host;
  return process.env.VERCEL_ENV === "production" && !host.endsWith("vercel.app") && !host.startsWith("localhost");
}

export async function submitToIndexNow(paths) {
  if (!indexNowEnabled()) return null;
  const base = siteUrl();
  const host = new URL(base).host;
  const urlList = [...new Set(paths.filter(Boolean).map((p) => (p.startsWith("http") ? p : `${base}${p}`)))].filter((u) => new URL(u).host === host).slice(0, 10000);
  if (!urlList.length) return null;
  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key: INDEXNOW_KEY, keyLocation: `${base}/${INDEXNOW_KEY}.txt`, urlList }),
      signal: AbortSignal.timeout(8000),
    });
    logger.info("indexnow.submitted", { count: urlList.length, status: res.status });
    return res.status;
  } catch (err) {
    logger.warn("indexnow.failed", { count: urlList.length, message: err.message });
    return null;
  }
}
