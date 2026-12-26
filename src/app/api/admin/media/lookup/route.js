import { requirePermission } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { HttpError, json, route } from "@/lib/http";
import { serializeAsset } from "@/lib/media/service";
import { idSchema } from "@/lib/validation/auth";

/**
 * GET /api/admin/media/lookup?ids=a,b,c — several assets in one request (no usage), for forms that show
 * many photos at once. Up to 100 ids; unknown or deleted ids are simply missing from the answer.
 */
export const GET = route(async (req) => {
  await requirePermission("read", "media");
  const ids = [...new Set((new URL(req.url).searchParams.get("ids") ?? "").split(",").filter(Boolean))];
  if (ids.length > 100 || !ids.every((id) => idSchema.safeParse(id).success)) throw new HttpError(400, "Invalid ids.");
  const rows = ids.length ? await db.mediaAsset.findMany({ where: { id: { in: ids }, deletedAt: null } }) : [];
  return json({ ok: true, assets: rows.map(serializeAsset) });
});
