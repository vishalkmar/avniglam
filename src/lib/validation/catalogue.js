import "./zodConfig.js";

import { z } from "zod";

import { categoryContentSchema, EMPTY_CATEGORY_CONTENT } from "../catalogue/categoryContent.js";
import { GROUP_KEYS } from "../catalogue/groups.js";
import { EMPTY_SERVICE_CONTENT, serviceContentSchema } from "../catalogue/serviceContent.js";

/**
 * Service catalogue schemas. Pure: shared by the admin forms (client), the API (server) and the
 * seed (plain Node, hence relative ".js" imports). Rich text (category guide) is sanitised by the API
 * on save, not here, because the sanitiser is server-only.
 */

const text = (max) =>
  z
    .string()
    .trim()
    .max(max, `Keep it under ${max} characters.`)
    .refine((v) => !/[<>]/.test(v), "Cannot contain < or >.");
const required = (max, msg) => text(max).refine((v) => v.length > 0, msg);
const optional = (max) => text(max).default("");

export const idSchema = z.string().regex(/^c[a-z0-9]{20,32}$/, "Invalid id.");
const mediaRef = idSchema.nullable().default(null);

/** URL slug: lowercase words joined by single hyphens. */
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+){0,9}$/;
export const slugSchema = z
  .string()
  .trim()
  .min(2, "Enter a URL slug.")
  .max(80, "Keep the slug under 80 characters.")
  .regex(SLUG_RE, "Use lowercase letters, numbers and single hyphens only.");

/** Turn a name into a slug suggestion ("Hair Spa + Hair Styling" -> "hair-spa-hair-styling"). */
export function slugify(name) {
  return String(name ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

export const STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"];

export const seoSchema = z
  .strictObject({
    title: optional(70),
    description: optional(170),
    noindex: z.boolean().default(false),
  })
  .default({ title: "", description: "", noindex: false });

const faqSchema = z
  .array(z.strictObject({ q: required(200, "Enter the question."), a: required(1200, "Enter the answer.") }))
  .max(20, "Up to 20 questions.");

export const categorySchema = z.strictObject({
  name: required(80, "Enter the category name."),
  slug: slugSchema,
  group: z.enum(GROUP_KEYS, { error: "Choose a group." }),
  tagline: optional(160),
  intro: optional(900),
  guide: z.string().max(20_000, "The guide text is too long.").default(""),
  faqs: faqSchema.default([]),
  imageId: mediaRef,
  status: z.enum(STATUSES).default("PUBLISHED"),
  seo: seoSchema,
  content: categoryContentSchema.default(EMPTY_CATEGORY_CONTENT),
});

const lineList = (maxItems, maxLen, label) =>
  z
    .array(required(maxLen, `Each ${label} must be 1 to ${maxLen} characters.`))
    .max(maxItems, `Up to ${maxItems} ${label}s.`)
    .default([])
    .transform((list) => [...new Set(list)]);

/** Whole rupees, 0 to 10 lakh. Empty = no price shown. */
const priceSchema = z
  .union([z.number(), z.string(), z.null()])
  .default(null)
  .transform((v, ctx) => {
    if (v === null || v === "") return null;
    const n = typeof v === "number" ? v : Number(String(v).replace(/[₹,\s]/g, ""));
    if (!Number.isInteger(n) || n < 0 || n > 1_000_000) {
      ctx.addIssue({ code: "custom", message: "Enter the price in whole rupees, e.g. 1499." });
      return z.NEVER;
    }
    return n;
  });

export const serviceSchema = z
  .strictObject({
    name: required(120, "Enter the service name."),
    slug: slugSchema,
    categoryId: idSchema,
    alsoIn: z.array(idSchema).max(10, "Up to 10 extra categories.").default([]),
    summary: optional(300),
    description: optional(5000),
    benefits: lineList(12, 160, "benefit"),
    includes: lineList(15, 160, "item"),
    suitableFor: lineList(10, 160, "line"),
    preparation: optional(1500),
    aftercare: optional(1500),
    duration: optional(60),
    priceFrom: priceSchema,
    priceNote: optional(160),
    showPrice: z.boolean().default(true),
    faqs: faqSchema.default([]),
    featured: z.boolean().default(false),
    isPackage: z.boolean().default(false),
    status: z.enum(STATUSES).default("DRAFT"),
    seo: seoSchema,
    imageId: mediaRef,
    gallery: z.array(idSchema).max(12, "Up to 12 gallery images.").default([]),
    content: serviceContentSchema.default(EMPTY_SERVICE_CONTENT),
  })
  .superRefine((s, ctx) => {
    if (s.showPrice && s.priceFrom === null)
      ctx.addIssue({
        code: "custom",
        path: ["priceFrom"],
        message: "Enter the starting price, or turn off “Show price”.",
      });
    if (s.alsoIn.includes(s.categoryId))
      ctx.addIssue({
        code: "custom",
        path: ["alsoIn"],
        message: "The main category is already included; remove it from this list.",
      });
    if (new Set(s.gallery).size !== s.gallery.length)
      ctx.addIssue({ code: "custom", path: ["gallery"], message: "The same image is in the gallery twice." });
  });

/** Category reorder: ids in the new order. */
export const reorderSchema = z.strictObject({ ids: z.array(idSchema).min(1).max(500) });

export { formatRupees } from "../format.js";
