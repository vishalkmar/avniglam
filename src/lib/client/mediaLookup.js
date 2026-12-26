"use client";

import { adminJson } from "./adminFetch";

/**
 * Loads library assets by id, batching every request made in the same moment into one call to
 * /api/admin/media/lookup and remembering answers for the page view. A form with 30 photo fields makes
 * one request instead of 30 (the admin API is rate limited per minute).
 */
const known = new Map(); // id -> Promise<asset|null>
let queue = new Map(); // id -> resolve
let timer = null;

function flush() {
  const batch = queue;
  queue = new Map();
  timer = null;
  const ids = [...batch.keys()];
  for (let i = 0; i < ids.length; i += 100) {
    const part = ids.slice(i, i + 100);
    adminJson(`/api/admin/media/lookup?ids=${part.join(",")}`)
      .then((r) => {
        const byId = new Map((r.ok ? r.data.assets : []).map((a) => [a.id, a]));
        for (const id of part) {
          batch.get(id)(byId.get(id) ?? null);
          if (!r.ok) known.delete(id); // retry next time instead of remembering a failure
        }
      })
      .catch(() => part.forEach((id) => (batch.get(id)(null), known.delete(id))));
  }
}

export function loadMedia(id) {
  if (!id) return Promise.resolve(null);
  if (!known.has(id)) {
    known.set(id, new Promise((resolve) => queue.set(id, resolve)));
    timer ??= setTimeout(flush, 20);
  }
  return known.get(id);
}

/** Forget a cached asset (after its alt text or crop changed). */
export const forgetMedia = (id) => known.delete(id);
