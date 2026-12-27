import { getCatalogue } from "@/lib/catalogue/data";
import { siteUrl } from "@/lib/env";
import { jsonLd } from "@/lib/seo/jsonLd";
import { organizationGraph } from "@/lib/seo/organization";
import { getSetting } from "@/lib/site-data";

/** Site-wide Organization + LocalBusiness JSON-LD from the admin settings (cached with them). */
export async function OrganizationJsonLd() {
  const [business, social, seo, { services }] = await Promise.all([getSetting("business"), getSetting("social"), getSetting("seo"), getCatalogue()]);
  // "From ₹X": the lowest price that is actually shown on the site.
  const prices = services.filter((s) => s.showPrice && s.priceFrom != null).map((s) => s.priceFrom);
  const graph = organizationGraph({ business, social, seo, url: siteUrl(), priceFrom: prices.length ? Math.min(...prices) : null });
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(graph) }} />;
}
