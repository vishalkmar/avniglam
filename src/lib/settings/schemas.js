import "../validation/zodConfig.js";

import { z } from "zod";

import { GROUPS } from "../catalogue/groups.js";
import { ICON_KEYS } from "../sections/icons.js";
import { isValidRange } from "../security/ipMatch.js";

/**
 * Site settings (SiteSetting key -> JSON). One strict Zod schema per key, used by the admin form
 * (instant feedback) AND the API (the real check). Pure module: safe on client and server.
 *
 * Every link field only accepts internal paths ("/contact"), https URLs, tel: or mailto:
 * — never javascript: or protocol-relative "//host" (Phase 20 todo 03).
 */

const text = (max, msg = "Too long.") => z.string().trim().max(max, msg);
const required = (max, msg) => z.string().trim().min(1, msg).max(max, "Too long.");
const noTags = (s) => s.refine((v) => !/[<>]/.test(v), "Cannot contain < or >.");

export const safeHref = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) =>
      v === "" ||
      /^\/(?!\/)[\w\-./?=&#%~+]*$/.test(v) ||
      /^https:\/\/[^\s/]+\.[^\s]+$/i.test(v) ||
      /^(tel:\+?[\d\s-]{6,20}|mailto:[^\s@]+@[^\s@]+\.[^\s@]+)$/i.test(v),
    {
      message: "Use a page path like /contact, an https:// link, tel: or mailto:.",
    },
  );

const httpsUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https:\/\/[^\s/]+\.[^\s]+$/i.test(v), "Use a full https:// link.");

const mediaId = z
  .string()
  .regex(/^c[a-z0-9]{20,32}$/)
  .nullable()
  .default(null);
const phone = z
  .string()
  .trim()
  .regex(/^\+?[\d\s-]{6,20}$/, "Use digits, spaces, + and - only, e.g. +91 98765 43210.");

/* ---------- business ---------- */
export const businessSchema = z.strictObject({
  name: noTags(required(80, "Enter the trading name.")),
  legalName: noTags(text(120)),
  tagline: noTags(text(160)),
  gst: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^$|^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, "GSTIN has 15 characters, e.g. 07BMMPA5592C1Z4."),
  address: z.strictObject({
    line1: noTags(text(120)),
    line2: noTags(text(120)),
    city: noTags(text(60)),
    pin: z
      .string()
      .trim()
      .regex(/^$|^\d{6}$/, "PIN code has 6 digits."),
    state: noTags(text(60)),
    country: noTags(text(60)),
  }),
  phones: z.array(z.strictObject({ label: noTags(text(40)), number: phone })).max(6),
  emails: z
    .array(
      z.strictObject({
        label: noTags(text(40)),
        email: z.string().trim().toLowerCase().email("Enter a valid email."),
      }),
    )
    .max(6),
  whatsapp: z
    .string()
    .trim()
    .regex(/^$|^\+?\d{10,15}$/, "Digits only with country code, e.g. 919876543210."),
  hours: noTags(text(120)),
  // Localities and cities where the team visits, shown on the contact page and in the footer.
  serviceAreas: noTags(text(300)),
  // The same localities one by one, for search engines and AI assistants (structured data, llms.txt).
  areaList: z.array(noTags(z.string().trim().min(2).max(60))).max(20).default([]),
  // Shown on booking forms and service pages, e.g. "Visits from 7 am; bridal bookings from 4 am".
  bookingNote: noTags(text(200)).default(""),
  mapUrl: httpsUrl.refine(
    (v) =>
      v === "" ||
      /^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed|^https:\/\/maps\.google\.[a-z.]+\//i.test(v),
    "Use the Google Maps embed link (Share > Embed a map).",
  ),
  // Phase 31 todo 19: the Google Business Profile, linked from the contact page and in structured data.
  googleBusinessUrl: httpsUrl
    .refine(
      (v) => v === "" || /^https:\/\/(g\.page|maps\.app\.goo\.gl|(www\.)?google\.[a-z.]+\/maps|business\.google\.com)\//i.test(v),
      "Use the share link of the Google Business Profile (maps.app.goo.gl/... or g.page/...).",
    )
    .default(""),
});

/* ---------- site photos (src/lib/site-photos.js) ---------- */
const photoList = (max) => z.array(z.strictObject({ imageId: mediaId })).max(max).default([]);
const GROUP_KEYS_LOCAL = ["FACE_SKIN", "MAKEUP", "HAIR", "BODY", "NAILS", "PACKAGES"];
export const photosSchema = z.strictObject({
  groups: z.strictObject(Object.fromEntries(GROUP_KEYS_LOCAL.map((k) => [k, photoList(4)]))).default({}),
  categoriesBanner: photoList(3),
  contactBanner: mediaId,
});

/** Optional colour: empty means "use the theme". */
const optColor = z.string().trim().regex(/^$|^#[0-9a-fA-F]{6}$/, "Use a colour like #8C1846, or leave empty.").default("");

/* ---------- top bar ---------- */
export const topbarSchema = z.strictObject({
  enabled: z.boolean(),
  showPhone: z.boolean(),
  showEmail: z.boolean(),
  showGst: z.boolean(),
  showHours: z.boolean(),
  message: noTags(text(90)),
  showWhatsApp: z.boolean().default(true),
  showOnPhone: z.boolean().default(true),
  bg: optColor,
  ink: optColor,
});

/* ---------- header ---------- */
export const headerSchema = z.strictObject({
  logoLightId: mediaId,
  logoDarkId: mediaId,
  logoText: noTags(required(60, "Enter the text shown when no logo is uploaded.")),
  ctaText: noTags(required(32, "Enter the button text.")),
  ctaHref: safeHref.refine((v) => v !== "", "Enter where the button goes."),
  showCall: z.boolean(),
  sticky: z.boolean(),
  showSearch: z.boolean(),
  floatingCall: z.boolean(),
  floatingWhatsApp: z.boolean(),
  // Phase 8: look of the header, logo and floating buttons.
  showWhatsApp: z.boolean().default(true),
  showTagline: z.boolean().default(true),
  logoSize: z.coerce.number().int().min(0).max(64).default(0), // 0 = design default
  logoTracking: z.coerce.number().int().min(0).max(40).default(16), // hundredths of an em
  bg: optColor,
  ink: optColor,
  scrolledBg: optColor,
  ctaBg: optColor,
  ctaInk: optColor,
  floatingSide: z.enum(["right", "left"]).default("right"),
  floatingLabel: z.boolean().default(true),
  floatingBg: optColor,
  floatingInk: optColor,
});

/* ---------- footer ---------- */
export const footerSchema = z.strictObject({
  aboutText: noTags(text(400)),
  showNewsletter: z.boolean(),
  newsletterText: noTags(text(160)),
  bottomText: noTags(text(160)),
  showGst: z.boolean(),
  showQuick: z.boolean().default(true),
  showPopular: z.boolean().default(true),
  showCategories: z.boolean().default(true),
  showContact: z.boolean().default(true),
  showSocial: z.boolean().default(true),
  bg: optColor,
  ink: optColor,
  accent: optColor,
});

/* ---------- social ---------- */
export const socialSchema = z.strictObject({
  instagram: httpsUrl,
  facebook: httpsUrl,
  youtube: httpsUrl,
  pinterest: httpsUrl.default(""),
  x: httpsUrl,
});

/* ---------- SEO defaults ---------- */
export const seoSchema = z.strictObject({
  siteName: noTags(required(60, "Enter the site name.")),
  titleTemplate: noTags(required(80, "Enter a template.")).refine(
    (v) => v.includes("%s"),
    "Keep %s where the page title goes.",
  ),
  defaultTitle: noTags(required(70, "Enter a default title.")),
  defaultDescription: noTags(text(170, "Keep it under 170 characters.")),
  ogImageId: mediaId,
  faviconId: mediaId,
  googleVerification: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9_-]{0,100}$/, "Paste only the content value of the meta tag."),
  bingVerification: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9_-]{0,100}$/, "Paste only the content value of the meta tag."),
  // Phase 28 todo 10: ask AI training crawlers (GPTBot, CCBot, ...) to stay away. Owner's choice.
  blockAiCrawlers: z.boolean().default(false),
});

/* ---------- analytics (IDs only — no scripts can be pasted) ---------- */
export const analyticsSchema = z.strictObject({
  // Google Tag Manager container (loads the tags set up in GTM, e.g. GA4).
  gtmId: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^$|^GTM-[A-Z0-9]{4,10}$/, "Tag Manager IDs look like GTM-ABC1234.")
    .default(""),
  ga4Id: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^$|^G-[A-Z0-9]{4,12}$/, "GA4 IDs look like G-ABC123XYZ."),
  clarityId: z
    .string()
    .trim()
    .regex(/^$|^[a-z0-9]{6,16}$/, "Clarity IDs are 6-16 lowercase letters/numbers."),
});

/* ---------- maintenance ---------- */
export const maintenanceSchema = z.strictObject({
  enabled: z.boolean(),
  title: noTags(required(80, "Enter a title.")),
  message: noTags(text(300)),
});

/* ---------- uploads (within hard caps in code) ---------- */
export const uploadsSchema = z.strictObject({
  imageMaxMB: z.coerce.number().min(0.5).max(5),
  pdfMaxMB: z.coerce.number().min(1).max(10),
  imageFormats: z
    .array(z.enum(["jpg", "png", "webp", "avif"]))
    .min(1, "Allow at least one image format.")
    .default(["jpg", "png", "webp", "avif"]),
  allowPdf: z.boolean().default(true),
});

/* ---------- abuse: rate limits within safe caps + blocked IPs (Phase 22 todos 13, 16) ---------- */
export const LIMIT_CAPS = {
  formsPerHour: { min: 1, max: 20, default: 5 },
  searchPerMinute: { min: 10, max: 120, default: 60 },
  uploadsPerHour: { min: 5, max: 100, default: 30 },
  apiPerMinute: { min: 60, max: 1000, default: 300 },
};
const capped = (k) =>
  z.coerce
    .number()
    .int("Use a whole number.")
    .min(LIMIT_CAPS[k].min, `At least ${LIMIT_CAPS[k].min}.`)
    .max(LIMIT_CAPS[k].max, `At most ${LIMIT_CAPS[k].max}.`)
    .default(LIMIT_CAPS[k].default);
export const abuseSchema = z.strictObject({
  formsPerHour: capped("formsPerHour"),
  searchPerMinute: capped("searchPerMinute"),
  uploadsPerHour: capped("uploadsPerHour"),
  apiPerMinute: capped("apiPerMinute"),
  blockedIps: z
    .array(
      z
        .string()
        .trim()
        .max(49)
        .refine(isValidRange, "Enter an IP address or range like 203.0.113.0/24 (no wider than /8, or /16 for IPv6)."),
    )
    .max(500)
    .default([]),
});

/* ---------- enquiries: who is told, and the spam block list (Phase 14) ---------- */
const listOf = (max, item) => z.array(item).max(max).default([]);
export const enquiriesSchema = z.strictObject({
  // Phase 21 todo 07: when on, editors and viewers only see enquiries assigned to them.
  assignedOnly: z.boolean().default(false),
  notifyEmails: listOf(5, z.string().trim().toLowerCase().email("Enter a valid email.")),
  acknowledge: z.boolean().default(true),
  blockedEmails: listOf(200, z.string().trim().toLowerCase().email("Enter a valid email.")),
  blockedDomains: listOf(
    200,
    z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9-]+(\.[a-z0-9-]+)+$/, "Enter a domain like example.com."),
  ),
  blockedWords: listOf(
    200,
    noTags(z.string().trim().toLowerCase().min(3, "Words need at least 3 letters.").max(40)),
  ),
});

/** Service groups as the owner names, colours and orders them (empty = the built-in value in catalogue/groups.js). */
const groupHex = z.string().trim().regex(/^$|^#[0-9a-fA-F]{6}$/, "Use a colour like #8C1846, or leave empty.").default("");
export const groupsSchema = z.strictObject(
  Object.fromEntries(
    GROUPS.map((g, i) => [
      g.key,
      z
        .strictObject({
          name: noTags(z.string().trim().max(40)).default(""),
          text: noTags(z.string().trim().max(200)).default(""),
          icon: z.union([z.literal(""), z.enum(ICON_KEYS)]).default(""),
          tint: groupHex,
          soft: groupHex,
          order: z.coerce.number().int().min(0).max(20).default(i),
        })
        .default({ name: "", text: "", icon: "", tint: "", soft: "", order: i }),
    ]),
  ),
);

/** key -> { schema, resource (role matrix), label } */
export const SETTINGS = {
  business: { schema: businessSchema, resource: "business", label: "Business details" },
  photos: { schema: photosSchema, resource: "siteSettings", label: "Site photos" },
  topbar: { schema: topbarSchema, resource: "siteSettings", label: "Top bar" },
  header: { schema: headerSchema, resource: "siteSettings", label: "Header" },
  footer: { schema: footerSchema, resource: "siteSettings", label: "Footer" },
  social: { schema: socialSchema, resource: "siteSettings", label: "Social links" },
  seo: { schema: seoSchema, resource: "seo", label: "SEO defaults" },
  analytics: { schema: analyticsSchema, resource: "security", label: "Analytics" },
  maintenance: { schema: maintenanceSchema, resource: "security", label: "Maintenance mode" },
  uploads: { schema: uploadsSchema, resource: "security", label: "Upload limits" },
  enquiries: { schema: enquiriesSchema, resource: "security", label: "Enquiries and spam" },
  abuse: { schema: abuseSchema, resource: "security", label: "Rate limits and blocked IPs" },
  groups: { schema: groupsSchema, resource: "categories", label: "Service groups" },
};

/** Real defaults (docs/Content.md, Memory.md). Used by the seed and whenever a key is missing. */
export const SETTING_DEFAULTS = {
  groups: Object.fromEntries(GROUPS.map((g, i) => [g.key, { name: "", text: "", icon: "", tint: "", soft: "", order: i }])),
  business: {
    name: "Avni Glam",
    legalName: "Avni Glam",
    tagline: "Where Elegance Meets Beauty",
    gst: "",
    address: { line1: "Jagat Puri", line2: "Krishna Nagar", city: "Delhi", pin: "110051", state: "Delhi", country: "India" },
    phones: [{ label: "Bookings", number: "+91 88825 42603" }],
    emails: [{ label: "Bookings", email: "glamavni4@gmail.com" }],
    whatsapp: "918882542603",
    hours: "Every day, 8:00 am to 8:00 pm",
    serviceAreas: "Jagat Puri, Krishna Nagar and nearby areas of Delhi. Share your locality when you book.",
    areaList: ["Jagat Puri", "Krishna Nagar"],
    bookingNote: "Bridal and early-morning bookings are available on request.",
    mapUrl: "",
    googleBusinessUrl: "",
  },
  photos: {
    groups: { FACE_SKIN: [], MAKEUP: [], HAIR: [], BODY: [], NAILS: [], PACKAGES: [] },
    categoriesBanner: [],
    contactBanner: null,
  },
  topbar: {
    enabled: true,
    showPhone: true,
    showEmail: false,
    showGst: false,
    showHours: true,
    message: "Where Elegance Meets Beauty. Book on WhatsApp or call us.",
    showWhatsApp: true,
    showOnPhone: true,
    bg: "",
    ink: "",
  },
  header: {
    logoLightId: null,
    logoDarkId: null,
    logoText: "Avni Glam",
    ctaText: "Book a Service",
    ctaHref: "/book",
    showCall: true,
    sticky: true,
    showSearch: true,
    floatingCall: true,
    floatingWhatsApp: true,
    showWhatsApp: true,
    showTagline: true,
    logoSize: 0,
    logoTracking: 16,
    bg: "",
    ink: "",
    scrolledBg: "",
    ctaBg: "",
    ctaInk: "",
    floatingSide: "right",
    floatingLabel: true,
    floatingBg: "",
    floatingInk: "",
  },
  footer: {
    aboutText:
      "Welcome to Avni Glam! We help you look beautiful and feel confident, with facials, makeup, hair, waxing, nails and bridal care at your home. Avni Glam: where elegance meets beauty.",
    showNewsletter: false,
    newsletterText: "Offers, seasonal packages and beauty tips. Two emails a month at most.",
    bottomText: "Avni Glam. All rights reserved.",
    showGst: false,
    showQuick: true,
    showPopular: true,
    showCategories: true,
    showContact: true,
    showSocial: true,
    bg: "",
    ink: "",
    accent: "",
  },
  social: {
    instagram: "https://www.instagram.com/avniglam_services/",
    facebook: "https://www.facebook.com/profile.php?id=61597013798680", youtube: "", pinterest: "", x: "" },
  seo: {
    siteName: "Avni Glam",
    titleTemplate: "%s | Avni Glam",
    defaultTitle: "Beauty Services at Home in Delhi | Avni Glam",
    defaultDescription:
      "Facials, waxing, threading, hair, makeup and bridal packages at home in Krishna Nagar, Jagat Puri and nearby Delhi. Book on WhatsApp with Avni Glam.",
    ogImageId: null,
    faviconId: null,
    googleVerification: "",
    bingVerification: "",
  },
  analytics: { gtmId: "", ga4Id: "", clarityId: "" },
  maintenance: {
    enabled: false,
    title: "We are updating the website",
    message: "The site will be back shortly. To book a service, please call or WhatsApp us.",
  },
  uploads: { imageMaxMB: 5, pdfMaxMB: 10, imageFormats: ["jpg", "png", "webp", "avif"], allowPdf: true },
  abuse: { formsPerHour: 5, searchPerMinute: 60, uploadsPerHour: 30, apiPerMinute: 300, blockedIps: [] },
  enquiries: { assignedOnly: false, notifyEmails: [], acknowledge: true, blockedEmails: [], blockedDomains: [], blockedWords: [] },
};

/** Merge a stored value over defaults and validate; invalid stored data falls back to defaults. */
export function normaliseSetting(key, stored) {
  const def = SETTING_DEFAULTS[key];
  const merged = stored && typeof stored === "object" ? { ...def, ...stored } : def;
  const r = SETTINGS[key].schema.safeParse(merged);
  return r.success ? r.data : def;
}
