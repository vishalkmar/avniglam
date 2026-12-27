import { draftMode } from "next/headers";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";

import { PageStyle, SectionRenderer } from "@/components/sections/SectionRenderer";
import { EditBridge } from "@/components/site/EditBridge";
import { PreviewBanner } from "@/components/site/PreviewBanner";
import { findRedirect, getCategoryPage, getCategorySlugs } from "@/lib/catalogue/data";
import { siteUrl } from "@/lib/env";
import { getPreviewPage, getPublishedPage } from "@/lib/pages";
import { TEMPLATES } from "@/lib/pages-shared";
import { isPreview } from "@/lib/preview";
import { normaliseSection } from "@/lib/sections/registry";
import { jsonLd } from "@/lib/seo/jsonLd";
import { localDescription, pageMetadata, placeWords } from "@/lib/seo/meta";
import { currentYear } from "@/lib/site-chrome";
import { SLUG_RE } from "@/lib/validation/catalogue";

export const ensureStatic = "navigation";
export const instant = false;

export async function generateStaticParams() {
  return (await getCategorySlugs()).map((category) => ({ category }));
}

export async function generateMetadata({ params }) {
  const { category: slug } = await params;
  if (!SLUG_RE.test(slug)) return {};
  const c = await getCategoryPage(slug);
  if (!c) return {};
  const seo = c.seo ?? {};
  const { city, where } = await placeWords();
  const prices = c.services.filter((s) => s.showPrice && s.priceFrom != null).map((s) => s.priceFrom);
  const facts = [where ? `At home in ${where}.` : "", prices.length ? `From ₹${Math.min(...prices).toLocaleString("en-IN")}.` : ""].filter(Boolean).join(" ");
  // The owner's description wins; a short one (or none) is completed with real areas and the lowest shown price.
  const own = seo.description || c.tagline || c.intro;
  return pageMetadata({
    ...(seo.title ? { absoluteTitle: seo.title } : { title: `${c.name} at Home${city ? ` in ${city}` : ""}` }),
    description: localDescription(own, facts),
    path: `/services/${c.slug}`,
    image: c.image,
    noindex: Boolean(seo.noindex),
  });
}

/** Blocks a category has nothing for (no extra text, no questions, no related) are left out, not drawn empty. */
const EMPTY = {
  categoryGuide: (c) => !c.guide,
  categoryFaq: (c) => !c.faqs.length,
  categoryRelated: (c) => !c.related.length,
};

/**
 * The category template (Admin > Pages > Category pages) with this category's own settings: blocks it hides
 * are dropped and its own blocks go above the booking band. In draft mode an admin sees the template draft.
 */
async function CategoryBody({ c, preview = false }) {
  const usePreview = preview && (await isPreview());
  const [tpl, year] = await Promise.all([usePreview ? getPreviewPage("category") : getPublishedPage("category"), currentYear()]);
  const content = c.content;
  const base = tpl?.sections ?? TEMPLATES.category.layout.map((type, i) => ({ id: `default-${i}`, type, data: normaliseSection(type, null) }));
  const sections = base.filter((s) => !content?.hide?.includes(s.type) && !EMPTY[s.type]?.(c));
  const own = (content?.extra ?? []).filter((b) => b.isVisible).map((b, i) => ({ id: `own-${i}`, type: b.type, data: normaliseSection(b.type, b.data) }));
  const at = sections.findLastIndex((s) => s.type === "sharedCta");
  sections.splice(at === -1 ? sections.length : at, 0, ...own);
  return (
    <>
      {usePreview ? (
        <>
          <PreviewBanner isDraft={tpl?.isDraft} />
          <EditBridge />
        </>
      ) : null}
      <PageStyle style={tpl?.style}>
        <SectionRenderer sections={sections} year={year} page={{ title: c.name, slug: "category" }} extra={{ category: c }} />
      </PageStyle>
    </>
  );
}

/** /services/<category> — one category drawn from the category template. */
export default async function CategoryPage({ params }) {
  const { category: slug } = await params;
  if (!SLUG_RE.test(slug)) notFound();
  const c = await getCategoryPage(slug);
  if (!c) {
    const to = await findRedirect(`/services/${slug}`);
    if (to) permanentRedirect(to);
    notFound();
  }
  const base = siteUrl();
  const ld = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: c.name,
    url: `${base}/services/${c.slug}`,
    itemListElement: c.services.map((s, i) => ({ "@type": "ListItem", position: i + 1, url: `${base}/service/${s.slug}`, name: s.name })),
  };
  const { isEnabled } = await draftMode();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
      {c.faqs.length ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: c.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }),
          }}
        />
      ) : null}
      {isEnabled ? (
        <Suspense fallback={null}>
          <CategoryBody c={c} preview />
        </Suspense>
      ) : (
        <CategoryBody c={c} />
      )}
    </>
  );
}
