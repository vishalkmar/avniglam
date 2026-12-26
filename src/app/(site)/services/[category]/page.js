import { ArrowRight } from "lucide-react";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";

import { BookButton } from "@/components/avni/BookButton";
import { CategoryCard } from "@/components/avni/CategoryCard";
import { PageBanner } from "@/components/avni/PageBanner";
import { ServicesBrowser, ServicesBrowserView } from "@/components/avni/ServicesBrowser";
import { SectionHead } from "@/components/avni/Title";
import { CtaBand } from "@/components/sections/HomeSections";
import { WhatsAppIcon } from "@/components/site/icons";
import { Button } from "@/components/ui/Button";
import Link from "@/components/ui/SmartLink";
import { Accordion } from "@/components/ui/Tabs";
import { findRedirect, getCategoryPage, getCategorySlugs } from "@/lib/catalogue/data";
import { groupByKey } from "@/lib/catalogue/groups";
import { siteUrl } from "@/lib/env";
import { formatRupees } from "@/lib/format";
import { getSharedCta } from "@/lib/pages";
import { sanitizeRichText } from "@/lib/security/sanitize";
import { jsonLd } from "@/lib/seo/jsonLd";
import { getSiteChrome } from "@/lib/site-chrome";
import { getSitePhotos } from "@/lib/site-photos";
import { imageForCategory, imageForService } from "@/lib/stockImages";
import { getT } from "@/lib/texts/server";
import { SLUG_RE } from "@/lib/validation/catalogue";
import { whatsappHref } from "@/lib/whatsapp";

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
  return {
    title: seo.title ? { absolute: seo.title } : `${c.name} at Home`,
    description: seo.description || c.tagline || c.intro.slice(0, 160),
    alternates: { canonical: `/services/${c.slug}` },
    ...(c.image ? { openGraph: { images: [c.image.url] } } : {}),
    ...(seo.noindex ? { robots: { index: false } } : {}),
  };
}

/** /services/<category> — one category: banner, every service in it, FAQs and related categories. */
export default async function CategoryPage({ params }) {
  const { category: slug } = await params;
  if (!SLUG_RE.test(slug)) notFound();
  const c = await getCategoryPage(slug);
  if (!c) {
    const to = await findRedirect(`/services/${slug}`);
    if (to) permanentRedirect(to);
    notFound();
  }
  const [chrome, t] = await Promise.all([getSiteChrome(), getT()]);
  const group = groupByKey(c.group);
  const prices = c.services.filter((s) => s.showPrice && s.priceFrom != null).map((s) => s.priceFrom);
  const from = prices.length ? Math.min(...prices) : null;
  const guide = c.guide ? sanitizeRichText(c.guide) : "";
  // The banner uses photos that are not on the service or category cards below it.
  const shown = (item, stock) => item.image?.url ?? stock(item).src;
  const onCards = new Set([...c.services.map((s) => shown(s, imageForService)), ...c.related.map((r) => shown(r, imageForCategory))]);
  const cover = c.image ? { src: c.image.url, alt: c.image.alt } : imageForCategory(c);
  const { groups } = await getSitePhotos();
  const photos = [cover, ...groups[c.group].filter((p) => p.src !== cover.src && !onCards.has(p.src))].slice(0, 3);
  const base = siteUrl();
  const ld = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: c.name,
    url: `${base}/services/${c.slug}`,
    itemListElement: c.services.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${base}/service/${s.slug}`,
      name: s.name,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
      <PageBanner
        crumbs={[{ label: "All services", href: "/services" }, { label: c.name }]}
        eyebrow={group?.name}
        title={c.name}
        intro={c.intro || c.tagline}
        asset={c.image}
        group={c.group}
        photos={photos}
        aside={
          from != null ? (
            <div className="absolute right-2 bottom-2 z-10 rounded-[22px] bg-card px-5 py-4 text-ink shadow-lg">
              <p className="text-[0.82rem] text-muted">{t("category.startingFrom")}</p>
              <p className="text-[1.8rem] leading-tight font-semibold text-[var(--g)] tabular-nums">{formatRupees(from)}</p>
            </div>
          ) : null
        }
      >
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <BookButton size="lg" variant="group">
            {t("btn.bookService")}
          </BookButton>
          {chrome.contact.whatsapp ? (
            <Button
              href={whatsappHref(chrome.contact.whatsapp, t("category.whatsappMessage", { brand: chrome.business.name, name: c.name.toLowerCase() }))}
              external
              variant="outline"
              size="lg"
            >
              <WhatsAppIcon className="size-5" /> {t("btn.askWhatsapp")}
            </Button>
          ) : null}
        </div>
        <p className="text-[0.88rem] text-muted">
          {c.services.length === 1 ? t("category.countOne") : t("category.count", { count: c.services.length })}
        </p>
      </PageBanner>

      <section className="section-y bg-bg" aria-label={`${c.name} services`}>
        <div className="container-site">
          {c.services.length ? (
            <Suspense
              fallback={
                <ServicesBrowserView categories={[{ slug: c.slug, name: c.name, group: c.group }]} services={c.services} lockedCategory={c.slug} />
              }
            >
              <ServicesBrowser categories={[{ slug: c.slug, name: c.name, group: c.group }]} services={c.services} lockedCategory={c.slug} />
            </Suspense>
          ) : (
            <div className="rounded-card bg-surface px-6 py-16 text-center">
              <p className="font-display text-[1.8rem] text-primary">{t("category.emptyTitle")}</p>
              <p className="mt-2 text-muted">{t("category.emptyText")}</p>
            </div>
          )}
        </div>
      </section>

      {guide ? (
        <section className="section-y bg-surface">
          {/* Safe: sanitised with the allow-list in lib/security/sanitize. */}
          <div className="container-site max-w-3xl prose-site" dangerouslySetInnerHTML={{ __html: guide }} />
        </section>
      ) : null}

      {c.faqs.length ? (
        <section className="section-y bg-bg">
          <div className="container-site grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <SectionHead eyebrow={t("category.faqEyebrow")} title={t("category.faqTitle", { name: c.name })} />
            <Accordion items={c.faqs.map((f, i) => ({ id: String(i), title: f.q, content: <p className="text-muted">{f.a}</p> }))} />
          </div>
        </section>
      ) : null}

      {c.related.length ? (
        <section className="section-y bg-surface">
          <div className="container-site flex flex-col gap-10">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <SectionHead eyebrow={t("category.relatedEyebrow")} title={t("category.relatedTitle")} />
              <Link href="/categories" className="inline-flex items-center gap-2 font-medium text-primary hover:text-accent-text">
                {t("btn.allCategories")} <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
              {c.related.map((r) => (
                <li key={r.slug}>
                  <CategoryCard category={r} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <CtaBand data={await getSharedCta()} ctx={{ contact: chrome.contact }} />
    </>
  );
}
