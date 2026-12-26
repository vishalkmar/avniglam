import { audit } from "@/lib/audit";
import { requirePermission } from "@/lib/auth/guard";
import { invalidate, TAGS } from "@/lib/cache";
import { db } from "@/lib/db";
import { assertSameOrigin, json, readJson, route } from "@/lib/http";
import { TEXT_DEFAULTS, TEXT_GROUPS } from "@/lib/texts/defaults";
import { siteTextSchema } from "@/lib/validation/texts";

/** GET /api/admin/site-texts — every site text with its default and the owner's value (if changed). */
export const GET = route(async () => {
  await requirePermission("read", "siteSettings");
  const rows = await db.siteText.findMany({ select: { key: true, value: true, updatedAt: true } });
  const saved = new Map(rows.map((r) => [r.key, r]));
  return json({
    ok: true,
    groups: TEXT_GROUPS,
    texts: Object.entries(TEXT_DEFAULTS).map(([key, d]) => ({
      key,
      group: d.group,
      label: d.label,
      default: d.value,
      max: d.max,
      value: saved.get(key)?.value ?? null,
      updatedAt: saved.get(key)?.updatedAt ?? null,
    })),
  });
});

/** PUT /api/admin/site-texts { key, value } — change one text; an empty value returns it to the default. */
export const PUT = route(async (req) => {
  assertSameOrigin(req);
  const user = await requirePermission("update", "siteSettings");
  const { key, value } = await readJson(req, siteTextSchema);
  const isDefault = value === "" || value === TEXT_DEFAULTS[key].value;
  if (isDefault) await db.siteText.deleteMany({ where: { key } });
  else await db.siteText.upsert({ where: { key }, update: { value, updatedById: user.id }, create: { key, value, updatedById: user.id } });
  invalidate(TAGS.siteTexts);
  await audit({ actorId: user.id, action: isDefault ? "settings.text_reset" : "settings.text_update", entity: "SiteText", entityId: key });
  return json({ ok: true, key, value: isDefault ? null : value });
});
