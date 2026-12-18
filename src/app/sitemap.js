import { sitemapEntries } from "@/lib/seo/sitemap";

/** /sitemap.xml — pages, categories, services and articles, with image entries. */
export default async function sitemap() {
  return sitemapEntries();
}
