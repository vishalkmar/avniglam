import { notFound, permanentRedirect } from "next/navigation";

import { managedMetadata, ManagedPage } from "@/components/site/ManagedPage";
import { findRedirect } from "@/lib/catalogue/data";
import { getPublishedPage, PAGE_SLUG, publishedLegalSlugs } from "@/lib/pages";

/**
 * Legal and policy pages /legal/<name>: the managed page "legal-<name>", edited in Admin > Pages.
 * New ones (for example a refund policy) are created in Admin > Pages with an address starting "legal-".
 */
export const ensureStatic = "navigation";
export const instant = false;

export async function generateStaticParams() {
  return (await publishedLegalSlugs()).map((page) => ({ page }));
}

export async function generateMetadata({ params }) {
  const { page } = await params;
  if (!PAGE_SLUG.test(page)) return {};
  return managedMetadata(`legal-${page}`, `/legal/${page}`);
}

export default async function LegalPage({ params }) {
  const { page } = await params;
  if (!PAGE_SLUG.test(page)) notFound();
  if (!(await getPublishedPage(`legal-${page}`))) {
    const to = await findRedirect(`/legal/${page}`);
    if (to) permanentRedirect(to);
    notFound();
  }
  return <ManagedPage slug={`legal-${page}`} />;
}
