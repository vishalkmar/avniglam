import "../validation/zodConfig.js";

import { z } from "zod";

import { safeHref } from "./schemas.js";

/** Menu locations and their rules (Phase 8 todo 04). Pure module. */
export const MENU_LOCATIONS = {
  HEADER: {
    label: "Header navigation",
    hint: "Main links across the top. Second-level links appear as a dropdown.",
    nested: true,
    maxItems: 9,
  },
  MEGA: {
    label: "Services mega menu",
    hint: "Service groups shown in the Beauty Categories dropdown. Categories under each group come from the catalogue automatically.",
    nested: true,
    maxItems: 8,
  },
  FOOTER_QUICK: {
    label: "Footer: quick links",
    hint: "Main pages in the footer.",
    nested: false,
    maxItems: 10,
  },
  FOOTER_SERVICES: {
    label: "Footer: services",
    hint: "Popular categories or services in the footer.",
    nested: false,
    maxItems: 10,
  },
  FOOTER_LEGAL: {
    label: "Footer: legal",
    hint: "Privacy, terms and similar links in the bottom bar.",
    nested: false,
    maxItems: 6,
  },
};
export const LOCATION_KEYS = Object.keys(MENU_LOCATIONS);

const label = z
  .string()
  .trim()
  .min(1, "Enter a label.")
  .max(60, "Keep labels short.")
  .refine((v) => !/[<>]/.test(v), "Cannot contain < or >.");
const href = safeHref.refine((v) => v !== "", "Enter a link.");

const child = z.strictObject({
  label,
  href,
  newTab: z.boolean().default(false),
  isVisible: z.boolean().default(true),
});
const parent = child.extend({ children: z.array(child).max(20).default([]) });

export function menuSchemaFor(location) {
  const cfg = MENU_LOCATIONS[location];
  const item = cfg.nested
    ? parent
    : child.extend({ children: z.array(child).max(0, "This menu has one level only.").default([]) });
  return z.strictObject({ items: z.array(item).max(cfg.maxItems, `At most ${cfg.maxItems} items here.`) });
}

/** Seed defaults. Every link points at a page that exists at launch (no dead links). */
export const MENU_DEFAULTS = {
  HEADER: [
    { label: "Home", href: "/", children: [] },
    { label: "About Us", href: "/about", children: [] },
    { label: "All Services", href: "/services", children: [] },
    { label: "Beauty Categories", href: "/categories", children: [] },
    { label: "Contact", href: "/contact", children: [] },
  ],
  MEGA: [
    { label: "Face & Skin", href: "/categories#face-skin", children: [] },
    { label: "Makeup & Draping", href: "/categories#makeup", children: [] },
    { label: "Hair", href: "/categories#hair", children: [] },
    { label: "Waxing & Body", href: "/categories#body", children: [] },
    { label: "Hands, Feet & Nails", href: "/categories#nails", children: [] },
    { label: "Bridal & Packages", href: "/categories#packages", children: [] },
  ],
  FOOTER_QUICK: [
    { label: "About us", href: "/about" },
    { label: "All services", href: "/services" },
    { label: "Beauty categories", href: "/categories" },
    { label: "Book a service", href: "/book" },
    { label: "FAQ", href: "/faq" },
    { label: "Contact", href: "/contact" },
  ],
  FOOTER_SERVICES: [
    { label: "Basic facial", href: "/service/basic-facial" },
    { label: "Korean facial", href: "/service/korean-facial" },
    { label: "De-tan facial", href: "/service/de-tan-facial" },
    { label: "Party makeup", href: "/service/party-makeup" },
    { label: "Bridal makeup", href: "/service/bridal-makeup" },
    { label: "Waxing", href: "/services/waxing" },
    { label: "Threading", href: "/services/threading" },
    { label: "Hair spa", href: "/service/hair-spa" },
    { label: "Manicure", href: "/services/manicure" },
    { label: "Pedicure", href: "/services/pedicure" },
  ],
  FOOTER_LEGAL: [
    { label: "Privacy policy", href: "/legal/privacy" },
    { label: "Terms and conditions", href: "/legal/terms" },
    { label: "Cancellation policy", href: "/legal/cancellation" },
    { label: "Cookie policy", href: "/legal/cookies" },
  ],
};
