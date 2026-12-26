import { z } from "zod";

import { serviceEditorShape, servicePath } from "@/lib/admin/catalogue";
import { deleteService, loadService, saveService } from "@/lib/admin/services";
import { requirePermission } from "@/lib/auth/guard";
import { assertSameOrigin, HttpError, json, readJson, route } from "@/lib/http";
import { idSchema } from "@/lib/validation/auth";
import { serviceSchema } from "@/lib/validation/catalogue";

async function load(ctx) {
  const { id } = await ctx.params;
  if (!idSchema.safeParse(id).success) throw new HttpError(404);
  const s = await loadService(id);
  if (!s) throw new HttpError(404);
  return s;
}

/** GET /api/admin/services/:id — editor data plus the public URL. */
export const GET = route(async (_req, ctx) => {
  await requirePermission("read", "services");
  const s = await load(ctx);
  return json({ ok: true, id: s.id, service: serviceEditorShape(s), path: servicePath(s.slug), updatedAt: s.updatedAt });
});

/** PUT /api/admin/services/:id — save everything (form, gallery, extra categories) in one transaction. */
export const PUT = route(async (req, ctx) => {
  assertSameOrigin(req);
  const user = await requirePermission("update", "services");
  const before = await load(ctx);
  const data = await readJson(req, serviceSchema, { maxBytes: 128 * 1024 });
  await saveService({ user, before, data });
  const after = await loadService(before.id);
  return json({ ok: true, service: serviceEditorShape(after), path: servicePath(after.slug) });
});

const quickSchema = z.strictObject({
  priceFrom: z.union([z.number(), z.string(), z.null()]).optional(),
  duration: z.string().max(60).optional(),
});

/**
 * PATCH /api/admin/services/:id { priceFrom?, duration? } — quick edit from the services table. The change
 * goes through the same checks, revision and cache refresh as a full save.
 */
export const PATCH = route(async (req, ctx) => {
  assertSameOrigin(req);
  const user = await requirePermission("update", "services");
  const before = await load(ctx);
  const patch = await readJson(req, quickSchema);
  const checked = serviceSchema.safeParse({ ...serviceEditorShape(before), ...patch });
  if (!checked.success) {
    const issue = checked.error.issues[0];
    throw new HttpError(400, issue.message, { body: { fields: { [issue.path.join(".")]: issue.message } } });
  }
  await saveService({ user, before, data: checked.data, note: "Quick edit", auditAction: "service.quick_edit" });
  const after = await loadService(before.id);
  return json({ ok: true, priceFrom: after.priceFrom, duration: after.duration });
});

/** DELETE /api/admin/services/:id — soft delete (old URL redirects to the category). */
export const DELETE = route(async (req, ctx) => {
  assertSameOrigin(req);
  const user = await requirePermission("delete", "services");
  const service = await load(ctx);
  await deleteService({ user, service });
  return json({ ok: true });
});
