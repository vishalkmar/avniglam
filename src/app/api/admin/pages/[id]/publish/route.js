import { editorShape, loadPageForEditor, publishPage } from "@/lib/admin/pages";
import { requirePermission } from "@/lib/auth/guard";
import { assertSameOrigin, json, route } from "@/lib/http";

/**
 * POST /api/admin/pages/:id/publish — the saved draft becomes the live page (see publishPage: checked again,
 * one transaction, a revision kept, caches expired).
 */
export const POST = route(async (req, ctx) => {
  assertSameOrigin(req);
  const user = await requirePermission("publish", "pages");
  const { id } = await ctx.params;
  await publishPage({ id, actorId: user.id });
  return json({ ok: true, page: editorShape(await loadPageForEditor(id)) });
});
