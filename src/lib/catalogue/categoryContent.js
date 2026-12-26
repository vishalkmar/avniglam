import "../validation/zodConfig.js";

import { z } from "zod";

import { TEMPLATES } from "../pages-shared.js";
import { parseSection, SECTIONS } from "../sections/registry.js";

/**
 * One category's own page settings, laid over the category template (Admin > Pages > Category pages):
 * banner texts and photos, colours, template blocks hidden on this page, blocks added to it only,
 * the WhatsApp question and the starting-price badge. Empty values mean "as the template / group".
 */

/** Template blocks a category may hide (its service list stays). */
export const HIDEABLE_BLOCKS = TEMPLATES.category.layout.filter((t) => t !== TEMPLATES.category.slot);

/** Blocks a category can add to its own page (placed above the booking band). */
export const EXTRA_BLOCK_TYPES = ["richText", "featureGrid", "video", "priceList", "banner", "quote", "contactStrip", "divider", "spacer"];

export const text = (max) => z.string().trim().max(max).refine((v) => !/[<>]/.test(v), "Cannot contain < or >.").default("");
const hex = z.string().trim().regex(/^$|^#[0-9a-fA-F]{6}$/, "Use a colour like #8C1846, or leave empty.").default("");
const id = z.string().regex(/^c[a-z0-9]{20,32}$/);

export const extraBlock = z
  .strictObject({ type: z.enum(EXTRA_BLOCK_TYPES), isVisible: z.boolean().default(true), data: z.record(z.string(), z.unknown()) })
  .transform((b, ctx) => {
    const r = parseSection(b.type, b.data);
    if (!r.success) {
      for (const issue of r.error.issues) ctx.addIssue({ code: "custom", path: ["data", ...issue.path], message: issue.message });
      return z.NEVER;
    }
    return { ...b, data: r.data };
  });

export const categoryContentSchema = z.strictObject({
  eyebrow: text(80),
  title: text(120),
  photo2: id.nullable().default(null), // the two smaller banner photos (the main one is the category image)
  photo3: id.nullable().default(null),
  tint: hex,
  soft: hex,
  hide: z.array(z.enum(HIDEABLE_BLOCKS)).max(HIDEABLE_BLOCKS.length).default([]),
  extra: z.array(extraBlock).max(8, "Up to 8 extra blocks.").default([]),
  whatsappText: text(200),
  showFrom: z.boolean().default(true),
});

export const EMPTY_CATEGORY_CONTENT = categoryContentSchema.parse({});

/** Stored JSON (possibly older or partial) as a clean object; never throws. A block that no longer passes is dropped. */
export function readCategoryContent(raw) {
  const o = raw && typeof raw === "object" ? raw : {};
  const extra = (Array.isArray(o.extra) ? o.extra : []).flatMap((b) => {
    const r = extraBlock.safeParse(b);
    return r.success ? [r.data] : [];
  });
  const r = categoryContentSchema.safeParse({ ...o, extra });
  return r.success ? r.data : { ...EMPTY_CATEGORY_CONTENT, extra };
}

/** Labels for the admin. */
export const BLOCK_LABEL = (type) => SECTIONS[type]?.label ?? type;
