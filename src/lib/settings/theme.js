import "../validation/zodConfig.js";

import { z } from "zod";

import { COLOR_TOKENS, FONT_WHITELIST } from "@/lib/theme/presets";
import { ACCENT_FONTS, CARD_SHADOWS, CAROUSEL_SPEEDS, SCRIPT_FONTS, TYPE_ROLES } from "@/lib/theme/tokens";

/** Strict schema for Theme.tokens (Phase 8 todo 08-11). Pure: used by the editor and the API. */

const hex = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Use a 6-digit hex colour like #0F3B3A.");
const int = (min, max) => z.number().int().min(min).max(max);
const colorSet = z.strictObject(Object.fromEntries(COLOR_TOKENS.map((t) => [t.key, hex])));

export const themeTokensSchema = z.strictObject({
  colors: z.strictObject({ light: colorSet, dark: colorSet }),
  fonts: z.strictObject({
    display: z.enum(FONT_WHITELIST.display.map((f) => f.id)),
    body: z.enum(FONT_WHITELIST.body.map((f) => f.id)),
    data: z.enum(FONT_WHITELIST.data.map((f) => f.id)),
    script: z.enum(SCRIPT_FONTS.map((f) => f.id)).optional(),
    accent: z.enum(ACCENT_FONTS.map((f) => f.id)).optional(),
  }),
  radius: z.strictObject({ button: z.number().int().min(0).max(999), card: z.number().int().min(0).max(40) }),
  density: z.enum(["comfortable", "compact"]),
  buttonStyle: z.enum(["solid", "outline"]),
  // Phase 3 groups. Optional: older themes keep working and get the defaults (lib/theme/tokens.js).
  type: z
    .strictObject(
      Object.fromEntries(
        TYPE_ROLES.map((r) => [
          r.key,
          z
            .strictObject({
              mobile: int(r.min, r.max),
              desktop: int(r.min, r.max),
              weight: z.union([300, 400, 500, 600, 700].map((w) => z.literal(w))),
              tracking: int(-50, 300), // thousandths of an em
              lineHeight: int(90, 200), // percent
            })
            .optional(),
        ]),
      ),
    )
    .optional(),
  buttons: z
    .strictObject({ height: int(36, 64), paddingX: int(12, 48), weight: z.union([400, 500, 600, 700].map((w) => z.literal(w))), uppercase: z.boolean(), tracking: int(0, 200) })
    .optional(),
  cards: z.strictObject({ shadow: z.enum(Object.keys(CARD_SHADOWS)), border: z.boolean(), padding: int(0, 32) }).optional(),
  layout: z.strictObject({ container: int(960, 1600), sectionMobile: int(24, 120), sectionDesktop: int(32, 200) }).optional(),
  decor: z.strictObject({ ornaments: z.boolean(), archFrames: z.boolean(), pattern: z.boolean(), petals: z.boolean() }).optional(),
  motion: z.strictObject({ reveal: z.boolean(), parallax: z.boolean(), carouselSpeed: z.enum(Object.keys(CAROUSEL_SPEEDS)) }).optional(),
});

export const themeNameSchema = z
  .string()
  .trim()
  .min(2, "Enter a name.")
  .max(40, "Keep the name under 40 characters.")
  .refine((v) => !/[<>]/.test(v), "Cannot contain < or >.");

export const themeCreateSchema = z.strictObject({
  name: themeNameSchema,
  fromId: z
    .string()
    .regex(/^c[a-z0-9]{20,32}$/)
    .optional(),
});

export const themeUpdateSchema = z
  .strictObject({
    name: themeNameSchema.optional(),
    mode: z.enum(["LIGHT", "DARK"]).optional(),
    tokens: themeTokensSchema.optional(),
  })
  .refine((v) => Object.keys(v).length > 0, "Nothing to change.");
