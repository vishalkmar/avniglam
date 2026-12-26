/** Page address rules shared by the public routes, the admin and validation. Pure. */

/** URL-safe page slug: lowercase words joined by single hyphens (also guards the [page] route). */
export const PAGE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+){0,6}$/;

/** Pages served under their own folder (/legal/privacy is the page "legal-privacy"), never at /<slug>. */
export const isNestedPageSlug = (slug) => slug.startsWith("legal-");
