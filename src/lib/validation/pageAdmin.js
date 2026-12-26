import "./zodConfig.js";

import { z } from "zod";

import { PAGE_SLUG } from "../pages-shared.js";

/**
 * Creating, renaming and removing pages (docs/cms phase 10).
 * Addresses used by fixed parts of the site can never be taken by a page.
 */
export const RESERVED_SLUGS = new Set([
  "home", "admin", "api", "services", "service", "categories", "category", "contact", "faq", "book", "legal",
  "journal", "newsletter", "sitemap", "robots", "search", "not-found", "images", "_next",
]);

const name = z
  .string()
  .trim()
  .min(2, "Enter a page name.")
  .max(80, "Keep the name under 80 characters.")
  .refine((v) => !/[<>]/.test(v), "Cannot contain < or >.");

export const pageSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(PAGE_SLUG, "Use lowercase words joined by hyphens, like bridal-offers.")
  .refine((s) => !RESERVED_SLUGS.has(s), "This address is used by the website. Choose another.");

export const pageCreateSchema = z.strictObject({
  title: name,
  slug: pageSlugSchema,
  from: z.union([z.literal("blank"), z.string().regex(/^c[a-z0-9]{20,32}$/)]).default("blank"),
  addToMenu: z.boolean().default(false),
});

export const pagePatchSchema = z
  .strictObject({
    slug: pageSlugSchema.optional(),
    unpublish: z.literal(true).optional(),
    // scheduled publish of the saved draft; null cancels
    publishAt: z.coerce
      .date()
      .refine((d) => d.getTime() > Date.now() - 60_000, "Choose a time in the future.")
      .nullable()
      .optional(),
  })
  .refine((v) => Object.keys(v).length > 0, "Nothing to change.");
