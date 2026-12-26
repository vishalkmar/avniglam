import { notFound, permanentRedirect } from "next/navigation";

import { managedMetadata, ManagedPage } from "@/components/site/ManagedPage";
import { findRedirect } from "@/lib/catalogue/data";
import { getPublishedPage, isNestedPageSlug, PAGE_SLUG, publishedPageSlugs } from "@/lib/pages";
import { isTemplateSlug } from "@/lib/pages-shared";

/**
 * Admin-managed pages: /about and any page added later
 * in Admin > Pages. Fixed routes (/products, /contact, ...) take priority over this one.
 *
 * ensureStatic = "navigation": a slug that was not prerendered waits for its full render instead of
 * streaming a fallback shell first, so an unknown or unpublished slug gets a real 404 status (no soft 404).
 */
export const ensureStatic = "navigation";
// Blocking on purpose (see above): published slugs are prerendered, so real navigations are instant anyway.
export const instant = false;

export async function generateStaticParams() {
  return (await publishedPageSlugs()).map((page) => ({ page }));
}

export async function generateMetadata({ params }) {
  const { page } = await params;
  if (!PAGE_SLUG.test(page) || page === "home" || isNestedPageSlug(page) || isTemplateSlug(page)) return {};
  return managedMetadata(page, `/${page}`);
}

export default async function CompanyPage({ params }) {
  const { page } = await params;
  if (!PAGE_SLUG.test(page) || page === "home" || isNestedPageSlug(page) || isTemplateSlug(page)) notFound();
  // A page whose address changed sends visitors to the new one (Admin > Pages keeps a redirect).
  if (!(await getPublishedPage(page))) {
    const to = await findRedirect(`/${page}`);
    if (to) permanentRedirect(to);
  }
  return <ManagedPage slug={page} />;
}
