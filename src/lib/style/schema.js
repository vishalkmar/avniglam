import "../validation/zodConfig.js";

import { z } from "zod";

/**
 * One style shape for the theme, a page, a section and a single element (docs/cms/02-Architecture.md §2.3).
 * Every value is a checked colour or a step on a scale, never free CSS, so styles cannot break the
 * layout or inject anything. Every key is optional: a level stores only what it overrides.
 * Pure module: used by the admin editors (instant feedback) and by the API (the real check).
 */

export const HEX = /^#[0-9a-f]{6}$/i;
const color = z.string().trim().regex(HEX, "Use a colour like #8C1846.");
const pct = z.number().int().min(0).max(100);

/** Scales. The CSS for each step lives in src/lib/style/css.js. */
export const SPACING = ["none", "xs", "sm", "md", "lg", "xl", "2xl"];
export const FONT_SIZES = ["xs", "sm", "base", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl"];
export const WEIGHTS = [300, 400, 500, 600, 700];
export const LINE_HEIGHTS = ["tight", "snug", "normal", "relaxed"];
export const TRACKING = ["tighter", "normal", "wide", "wider", "widest"];
export const RADII = ["none", "sm", "md", "lg", "xl", "full"];
export const SHADOWS = ["none", "sm", "md", "lg"];
export const WIDTHS = ["narrow", "normal", "wide", "full"];
export const RATIOS = ["1:1", "4:3", "3:4", "4:5", "16:9", "3:2"];
export const FONT_ROLES = ["display", "body", "script", "accent"];
/** Parts of a card the owner can hide (data-card-part="…" in the card components). */
export const CARD_PARTS = ["summary", "duration", "price", "badges", "details", "book", "category"];

const step = (list) => z.enum(list);
const mediaId = z.string().regex(/^c[a-z0-9]{20,32}$/, "Choose a photo from the library.");

const px = (min, max) => z.number().int().min(min).max(max);

/** One text role. Sizes in px: `desktop` and optional `mobile` (the size grows smoothly in between). */
export const textStyleSchema = z.strictObject({
  font: step(FONT_ROLES).optional(),
  desktop: px(10, 120).optional(),
  mobile: px(10, 120).optional(),
  weight: z.union(WEIGHTS.map((w) => z.literal(w))).optional(),
  lineHeight: step(LINE_HEIGHTS).optional(),
  tracking: step(TRACKING).optional(),
  case: z.enum(["none", "upper", "lower", "capitalize"]).optional(),
  italic: z.boolean().optional(),
  color: color.optional(),
  align: z.enum(["left", "center", "right"]).optional(),
  background: color.optional(), // buttons and badges
  hidden: z.boolean().optional(),
});

export const backgroundSchema = z.strictObject({
  color: color.optional(),
  gradient: z.strictObject({ from: color, to: color, angle: z.number().int().min(0).max(360) }).optional(),
  imageId: mediaId.optional(),
  overlay: z.strictObject({ color, opacity: pct }).optional(),
  pattern: z.enum(["none", "dots", "lines"]).optional(),
});

export const cardStyleSchema = z.strictObject({
  background: color.optional(),
  textColor: color.optional(),
  radius: step(RADII).optional(),
  shadow: step(SHADOWS).optional(),
  border: z.strictObject({ color, width: z.number().int().min(0).max(4) }).optional(),
  padding: step(SPACING).optional(),
  imageRatio: step(RATIOS).optional(),
  imageFit: z.enum(["cover", "contain"]).optional(),
  hover: z.enum(["lift", "zoom", "none"]).optional(),
  // Which parts a card shows (false hides that part) and the words on its buttons.
  show: z
    .strictObject(Object.fromEntries(CARD_PARTS.map((p) => [p, z.boolean().optional()])))
    .optional(),
  labels: z
    .strictObject({
      book: z.string().trim().max(30).refine((v) => !/[<>]/.test(v), "Cannot contain < or >.").optional(),
      details: z.string().trim().max(30).refine((v) => !/[<>]/.test(v), "Cannot contain < or >.").optional(),
    })
    .optional(),
  columns: z
    .strictObject({
      mobile: z.number().int().min(1).max(2).optional(),
      tablet: z.number().int().min(1).max(4).optional(),
      desktop: z.number().int().min(1).max(6).optional(),
    })
    .optional(),
});

/** Section or page style. */
export const blockStyleSchema = z.strictObject({
  background: backgroundSchema.optional(),
  text: z.strictObject({ color: color.optional(), muted: color.optional(), accent: color.optional(), heading: color.optional() }).optional(),
  spacing: z.strictObject({ top: step(SPACING).optional(), bottom: step(SPACING).optional(), gap: step(SPACING).optional() }).optional(),
  width: step(WIDTHS).optional(),
  align: z.enum(["left", "center"]).optional(),
  radius: step(RADII).optional(),
  type: z.strictObject({ title: textStyleSchema.optional(), body: textStyleSchema.optional(), eyebrow: textStyleSchema.optional() }).optional(),
  card: cardStyleSchema.optional(),
  hide: z.strictObject({ mobile: z.boolean().optional(), desktop: z.boolean().optional() }).optional(),
  height: z.enum(["auto", "short", "medium", "tall", "screen"]).optional(),
  carousel: z
    .strictObject({ auto: z.boolean().optional(), speed: z.enum(["slow", "normal", "fast"]).optional(), arrows: z.boolean().optional() })
    .optional(),
});

/** A section's style: the block style plus an anchor id for menu links (/about#team). */
export const sectionStyleSchema = blockStyleSchema.extend({
  anchor: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+){0,5}$/, "Use lowercase words joined by hyphens, like our-team.")
    .optional(),
});

/** Element overrides inside a section, keyed by slot path ("slides.k3f9.title"). */
export const elementStylesSchema = z.record(z.string().regex(/^[a-zA-Z0-9_.-]{1,120}$/), textStyleSchema).refine(
  (v) => Object.keys(v).length <= 300,
  "Too many element styles in one section.",
);

/** Deep merge of style levels (theme → page → section). Later levels win; undefined never erases. */
export function mergeStyles(...levels) {
  const out = {};
  for (const level of levels) {
    if (!level || typeof level !== "object") continue;
    for (const [k, v] of Object.entries(level)) {
      if (v === undefined) continue;
      out[k] = v && typeof v === "object" && !Array.isArray(v) && out[k] && typeof out[k] === "object" ? mergeStyles(out[k], v) : v;
    }
  }
  return out;
}
