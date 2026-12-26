import { publishPage } from "@/lib/admin/pages";
import { requirePermission } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { assertSameOrigin, json, route } from "@/lib/http";

/** POST /api/admin/pages/publish-all — publish every page that has a saved draft; reports any that could not go live. */
export const POST = route(async (req) => {
  assertSameOrigin(req);
  const user = await requirePermission("publish", "pages");
  const pages = await db.page.findMany({ where: { deletedAt: null, draftData: { not: null } }, select: { id: true, title: true } });
  const done = [];
  const failed = [];
  for (const p of pages) {
    try {
      await publishPage({ id: p.id, actorId: user.id, note: "Published (all drafts)" });
      done.push(p.title);
    } catch (err) {
      failed.push({ title: p.title, error: err.message });
    }
  }
  return json({ ok: true, done, failed });
});
