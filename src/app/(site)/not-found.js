import { TemplatePage } from "@/components/site/ManagedPage";

export const metadata = { title: "Page not found", robots: { index: false } };

/**
 * 404 for notFound() thrown inside the public site (unknown or unpublished slug). The (site) layout provides
 * the header and footer; the body is the template page "not-found" (Admin > Pages > Templates).
 */
export default function SiteNotFound() {
  return <TemplatePage name="not-found" />;
}
