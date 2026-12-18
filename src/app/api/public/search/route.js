import { db } from "@/lib/db";
import { errorResponse, json, route } from "@/lib/http";
import { clientIp } from "@/lib/security/ip";
import { likeTerm } from "@/lib/security/like";
import { rateLimit } from "@/lib/security/rateLimit";
import { noDatabase, starterCatalogue } from "@/lib/starter";
import { formatRupees } from "@/lib/validation/catalogue";

/**
 * GET /api/public/search?q= — header search over services and categories.
 * - Published, non-deleted items only; a few fields each; max 8 services + 5 categories.
 * - Rate limited per IP; refuses cross-site callers (Sec-Fetch-Site) so it is not an open catalogue API.
 * - Query length capped; Prisma parameterises it.
 */
export const GET = route(async (req) => {
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return errorResponse(403);

  const limited = await rateLimit("search", clientIp(req.headers));
  if (!limited.success)
    return errorResponse(429, "Too many searches. Please wait a moment.", { retryAfter: limited.retryAfter });

  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 80);
  if (q.length < 2) return json({ ok: true, services: [], categories: [] });

  if (noDatabase()) {
    const hit = (...t) => t.join(" ").toLowerCase().includes(q.toLowerCase());
    const all = starterCatalogue();
    return json({
      ok: true,
      services: all.services
        .filter((s) => hit(s.name, s.summary))
        .slice(0, 8)
        .map((s) => ({ name: s.name, href: `/service/${s.slug}`, detail: `${s.category.name} · from ${formatRupees(s.priceFrom)} · ${s.duration}` })),
      categories: all.categories
        .filter((c) => hit(c.name, c.tagline))
        .slice(0, 5)
        .map((c) => ({ name: c.name, href: `/services/${c.slug}`, count: c.count })),
    });
  }

  const contains = { contains: likeTerm(q), mode: "insensitive" };
  const live = { status: "PUBLISHED", deletedAt: null };
  const [services, categories] = await Promise.all([
    db.service.findMany({
      where: { ...live, category: live, OR: [{ name: contains }, { summary: contains }] },
      orderBy: [{ featured: "desc" }, { name: "asc" }],
      take: 8,
      select: {
        name: true,
        slug: true,
        priceFrom: true,
        showPrice: true,
        duration: true,
        category: { select: { name: true } },
      },
    }),
    db.serviceCategory.findMany({
      where: { ...live, OR: [{ name: contains }, { tagline: contains }] },
      orderBy: { order: "asc" },
      take: 5,
      select: { name: true, slug: true, _count: { select: { services: { where: live } } } },
    }),
  ]);

  return json(
    {
      ok: true,
      services: services.map((s) => ({
        name: s.name,
        href: `/service/${s.slug}`,
        detail: [s.category.name, s.showPrice && s.priceFrom != null ? `from ${formatRupees(s.priceFrom)}` : "", s.duration ?? ""]
          .filter(Boolean)
          .join(" · "),
      })),
      categories: categories.map((c) => ({
        name: c.name,
        href: `/services/${c.slug}`,
        count: c._count.services,
      })),
    },
    { headers: { "Cache-Control": "private, max-age=30" } },
  );
});
