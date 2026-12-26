/** Page address rules shared by the public routes, the admin and validation. Pure. */

/** URL-safe page slug: lowercase words joined by single hyphens (also guards the [page] route). */
export const PAGE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+){0,6}$/;

/** Pages served under their own folder (/legal/privacy is the page "legal-privacy"), never at /<slug>. */
export const isNestedPageSlug = (slug) => slug.startsWith("legal-");

/**
 * Template pages: the editable layout of a fixed route. Each is a Page (kind TEMPLATE) whose slug is the
 * route name. `slot` is the data block the route cannot work without (it can be hidden, not removed);
 * `layout` is today's design, used to seed the page and whenever the row is missing (fresh or no database).
 */
export const TEMPLATES = {
  services: {
    title: "All services",
    label: "All services page",
    path: "/services",
    slot: "servicesBrowser",
    layout: ["servicesBrowser", "sharedCta"],
  },
  categories: {
    title: "Beauty categories",
    label: "Categories page",
    path: "/categories",
    slot: "categoryGroups",
    layout: ["templateBanner", "categoryGroups", "sharedCta"],
  },
  contact: {
    title: "Contact",
    label: "Contact page",
    path: "/contact",
    slot: "contactDetails",
    layout: ["templateBanner", "contactDetails"],
  },
  faq: {
    title: "FAQ",
    label: "FAQ page",
    path: "/faq",
    slot: "faqList",
    layout: ["templateBanner", "faqList", "sharedCta"],
  },
  category: {
    title: "Category page",
    label: "Category pages (all categories)",
    path: null, // previewed on a real category (the editor is given one)
    slot: "categoryServices",
    layout: [
      "categoryBanner",
      "categoryServices",
      "categoryGuide",
      "categoryFaq",
      "categoryRelated",
      "sharedCta",
    ],
  },
  service: {
    title: "Service page",
    label: "Service pages (all services)",
    path: null, // previewed on a real service (the editor is given one)
    slot: "serviceDetails",
    layout: ["serviceHero", "serviceDetails", "serviceRelated", "sharedCta"],
  },
  "not-found": {
    title: "Page not found",
    label: "Page not found (404)",
    path: "/not-found",
    slot: "notFoundBody",
    layout: ["notFoundBody"],
  },
};

export const TEMPLATE_KEYS = Object.keys(TEMPLATES);
export const isTemplateSlug = (slug) => Object.hasOwn(TEMPLATES, slug);

/**
 * Rules for a template's sections (null when fine): its data block must stay, and data blocks made for
 * one template cannot be placed on another page. `templatesOf(type)` gives a type's allowed templates.
 */
export function templateProblem(slug, sections, templatesOf) {
  const t = TEMPLATES[slug];
  if (t && !sections.some((s) => s.type === t.slot))
    return `This page needs its main block. Hide it instead of removing it.`;
  for (const s of sections) {
    const allowed = templatesOf(s.type);
    if (allowed && !allowed.includes(slug))
      return `A block on this page belongs to another page template. Remove it.`;
  }
  return null;
}
