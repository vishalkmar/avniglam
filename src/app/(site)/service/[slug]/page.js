import { draftMode } from "next/headers";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";

import { PageStyle, SectionRenderer } from "@/components/sections/SectionRenderer";
import { ServiceMobileBar } from "@/components/sections/ServiceSections";
import { EditBridge } from "@/components/site/EditBridge";
import { PreviewBanner } from "@/components/site/PreviewBanner";
import { findRedirect, getServicePage, getServiceSlugs } from "@/lib/catalogue/data";
import { siteUrl } from "@/lib/env";
import { getPreviewPage, getPublishedPage } from "@/lib/pages";
import { TEMPLATES } from "@/lib/pages-shared";
import { isPreview } from "@/lib/preview";
import { normaliseSection } from "@/lib/sections/registry";
import { jsonLd } from "@/lib/seo/jsonLd";
import { currentYear, getSiteChrome } from "@/lib/site-chrome";
import { imageForService } from "@/lib/stockImages";
import { SLUG_RE } from "@/lib/validation/catalogue";

export const ensureStatic = "navigation";
export const instant = false;

export async function generateStaticParams() {
  return (await getServiceSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  if (!SLUG_RE.test(slug)) return {};
  const s = await getServicePage(slug);
  if (!s) return {};
  const seo = s.seo ?? {};
  return {
    title: seo.title ? { absolute: seo.title } : `${s.name} at Home`,
    description: seo.description || (await autoDescription(s)),
    alternates: { canonical: `/service/${s.slug}` },
    openGraph: { images: [s.image?.url ?? imageForService(s).src] },
    ...(seo.noindex ? { robots: { index: false } } : {}),
  };
}

/**
 * The service template (Admin > Pages > Service pages) with this service's own settings: blocks it hides are
 * dropped and its own blocks go above the booking band. In draft mode an admin sees the template draft.
 */
async function ServiceBody({ s, preview = false }) {
  const usePreview = preview && (await isPreview());
  const [tpl, year] = await Promise.all([usePreview ? getPreviewPage("service") : getPublishedPage("service"), currentYear()]);
  const base = tpl?.sections ?? TEMPLATES.service.layout.map((type, i) => ({ id: `default-${i}`, type, data: normaliseSection(type, null) }));
  const limit = base.find((b) => b.type === "serviceRelated")?.data.limit ?? 8;
  const service = { ...s, related: s.related.slice(0, limit) };
  const content = s.content;
  const sections = base.filter((b) => !content?.hide?.includes(b.type) && !(b.type === "serviceRelated" && !service.related.length));
  const own = (content?.extra ?? []).filter((b) => b.isVisible).map((b, i) => ({ id: `own-${i}`, type: b.type, data: normaliseSection(b.type, b.data) }));
  const at = sections.findLastIndex((b) => b.type === "sharedCta");
  sections.splice(at === -1 ? sections.length : at, 0, ...own);
  const bar = base.find((b) => b.type === "serviceDetails")?.data.showMobileBar !== false;
  return (
    <>
      {usePreview ? (
        <>
          <PreviewBanner isDraft={tpl?.isDraft} />
          <EditBridge />
        </>
      ) : null}
      <PageStyle style={tpl?.style}>
        <SectionRenderer sections={sections} year={year} page={{ title: s.name, slug: "service" }} extra={{ service }} />
      </PageStyle>
      {bar ? <ServiceMobileBar s={s} /> : null}
    </>
  );
}

/** /service/<slug> — one service drawn from the service template, with booking. */
/**
 * Description when the owner has not written one: the card summary, then where and from what price, all from
 * the site's own data (areas from Business details, the price only if the page shows it), kept under 160 characters.
 */
async function autoDescription(s) {
  const { business } = await getSiteChrome();
  const areas = business.areaList?.length ? business.areaList.slice(0, 3).join(", ") : business.address?.city;
  const extra = [areas ? `At home in ${areas}.` : "", s.showPrice && s.priceFrom != null ? `From ₹${s.priceFrom.toLocaleString("en-IN")}.` : ""].filter(Boolean).join(" ");
  const text = [s.summary?.trim(), extra].filter(Boolean).join(" ");
  return text.length <= 160 ? text : `${text.slice(0, 157).replace(/\s+\S*$/, "")}…`;
}

/** FAQPage from the same questions the page shows. */
const faqLd = (faqs) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

export default async function ServicePage({ params }) {
  const { slug } = await params;
  if (!SLUG_RE.test(slug)) notFound();
  const s = await getServicePage(slug);
  if (!s) {
    const to = await findRedirect(`/service/${slug}`);
    if (to) permanentRedirect(to);
    notFound();
  }
  const chrome = await getSiteChrome();
  const stock = imageForService(s);
  const base = siteUrl();
  const ld = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.name,
    description: s.summary,
    serviceType: s.category.name,
    url: `${base}/service/${s.slug}`,
    image: s.image?.url ?? `${base}${stock.src}`,
    provider: { "@type": "BeautySalon", "@id": `${base}/#business`, name: chrome.business.name, url: base, telephone: chrome.contact.phone || undefined },
    areaServed: chrome.business.areaList?.length ? chrome.business.areaList.map((name) => ({ "@type": "Place", name })) : chrome.business.address.city || undefined,
    ...(s.showPrice && s.priceFrom != null
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "INR",
            price: s.priceFrom,
            priceSpecification: { "@type": "PriceSpecification", minPrice: s.priceFrom, priceCurrency: "INR" },
          },
        }
      : {}),
  };
  const { isEnabled } = await draftMode();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
      {s.faqs.length ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqLd(s.faqs)) }} /> : null}
      {isEnabled ? (
        <Suspense fallback={null}>
          <ServiceBody s={s} preview />
        </Suspense>
      ) : (
        <ServiceBody s={s} />
      )}
    </>
  );
}
