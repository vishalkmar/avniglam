import { duplicateService, loadService } from "@/lib/admin/services";
import { requirePermission } from "@/lib/auth/guard";
import { assertSameOrigin, HttpError, json, route } from "@/lib/http";
import { idSchema } from "@/lib/validation/auth";

/** POST /api/admin/services/:id/duplicate — draft copy; returns the new id. */
export const POST = route(async (req, ctx) => {
  assertSameOrigin(req);
  const user = await requirePermission("create", "services");
  const { id } = await ctx.params;
  if (!idSchema.safeParse(id).success) throw new HttpError(404);
  const service = await loadService(id);
  if (!service) throw new HttpError(404);
  const newId = await duplicateService({ user, service });
  return json({ ok: true, id: newId }, { status: 201 });
});
