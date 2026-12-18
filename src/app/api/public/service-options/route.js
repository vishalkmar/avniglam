import { getServiceOptions } from "@/lib/catalogue/data";
import { errorResponse, json, route } from "@/lib/http";

/**
 * GET /api/public/service-options — names of live services for the booking form's service picker.
 * Public data only (name, slug, category). Same-origin callers only; short browser cache.
 */
export const GET = route(async (req) => {
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return errorResponse(403);
  const options = await getServiceOptions();
  return json({ ok: true, options }, { headers: { "Cache-Control": "private, max-age=300" } });
});
