import { ArrowLeft, Check, Clock, Droplets, HeartHandshake, House, Phone, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import { notFound, permanentRedirect } from "next/navigation";

import { AnyImage } from "@/components/avni/AnyImage";
import { BookButton } from "@/components/avni/BookButton";
import { CardRail } from "@/components/avni/CardRail";
import { ServiceBadges } from "@/components/avni/Ornaments";
import { PhotoCollage } from "@/components/avni/PageBanner";
import { PriceTag, ServiceCard } from "@/components/avni/ServiceCard";
import { SectionHead } from "@/components/avni/Title";
import { CtaBand } from "@/components/sections/HomeSections";
import { Breadcrumb } from "@/components/site/Breadcrumb";
import { WhatsAppIcon } from "@/components/site/icons";
import { Button } from "@/components/ui/Button";
import Link from "@/components/ui/SmartLink";
import { Accordion } from "@/components/ui/Tabs";
import { findRedirect, getServicePage, getServiceSlugs } from "@/lib/catalogue/data";
import { groupStyle } from "@/lib/catalogue/groups";
import { siteUrl } from "@/lib/env";
import { getSharedCta } from "@/lib/pages";
import { jsonLd } from "@/lib/seo/jsonLd";
import { getSiteChrome } from "@/lib/site-chrome";
import { getSitePhotos } from "@/lib/site-photos";
import { imageForService } from "@/lib/stockImages";
import { getT } from "@/lib/texts/server";
import { SLUG_RE } from "@/lib/validation/catalogue";
import { serviceMessage, whatsappHref } from "@/lib/whatsapp";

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
    description: seo.description || s.summary,
    alternates: { canonical: `/service/${s.slug}` },
    openGraph: { images: [s.image?.url ?? imageForService(s).src] },
    ...(seo.noindex ? { robots: { index: false } } : {}),
  };
}

const paragraphs = (text = "") =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

const PROMISES = [
  { Icon: House, text: "service.promise1" },
  { Icon: ShieldCheck, text: "service.promise2" },
  { Icon: HeartHandshake, text: "service.promise3" },
];

/** /service/<slug> — one service in full, with booking. */
export default async function ServicePage({ params }) {
  const { slug } = await params;
  if (!SLUG_RE.test(slug)) notFound();
  const s = await getServicePage(slug);
  if (!s) {
    const to = await findRedirect(`/service/${slug}`);
    if (to) permanentRedirect(to);
    notFound();
  }
  const [chrome, t] = await Promise.all([getSiteChrome(), getT()]);
  const wa = whatsappHref(chrome.contact.whatsapp, serviceMessage(s.name, chrome.business.name));
  const stock = imageForService(s);
  const thumbs = s.gallery.slice(0, 4);
  const base = siteUrl();
  const ld = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.name,
    description: s.summary,
    serviceType: s.category.name,
    url: `${base}/service/${s.slug}`,
    image: s.image?.url ?? `${base}${stock.src}`,
    provider: { "@type": "BeautySalon", name: chrome.business.name, url: base, telephone: chrome.contact.phone || undefined },
    areaServed: chrome.business.address.city || undefined,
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
  const service = { slug: s.slug, name: s.name };
  const tint = groupStyle(s.category.group);
  // Two small photos beside the main one; never a photo that is repeated in "Related services" below.
  const main = s.image ? { src: s.image.url, alt: s.image.alt } : stock;
  const shown = new Set([main.src, ...s.related.map((r) => r.image?.url ?? imageForService(r).src)]);
  const { groups } = await getSitePhotos();
  const photos = [main, ...groups[s.category.group].filter((p) => !shown.has(p.src))].slice(0, 3);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />

      {/* Hero */}
      <section style={tint} className="relative isolate overflow-hidden bg-[var(--g-soft)] text-[#2b1822]">
        <div className="container-site flex flex-col gap-8 py-8 md:py-12">
          <Breadcrumb
            items={[
              { label: "All services", href: "/services" },
              { label: s.category.name, href: `/services/${s.category.slug}` },
              { label: s.name },
            ]}
          />
          <div className="grid items-start gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <div className="flex flex-col gap-3">
              <PhotoCollage asset={s.image} photos={photos}>
                <ServiceBadges service={s} className="absolute right-4 bottom-12 z-10 [&>span]:h-9 [&>span]:px-4 [&>span]:text-[0.85rem]" />
              </PhotoCollage>
              {thumbs.length ? (
                <ul className="grid grid-cols-4 gap-3">
                  {thumbs.map((g, i) => (
                    <li key={i} className="relative aspect-square overflow-hidden rounded-[14px]">
                      <AnyImage asset={g} sizes="12vw" />
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            <div className="flex flex-col gap-6 lg:pt-4">
              <Link
                href={`/services/${s.category.slug}`}
                className="inline-flex items-center gap-2 self-start rounded-full bg-white px-4 py-2 text-[0.88rem] font-medium text-[var(--g)] hover:underline"
              >
                <Sparkles aria-hidden="true" className="size-3.5" /> {s.category.name}
              </Link>
              <h1 className="text-display text-[#2b1822]">{s.name}</h1>
              {s.summary ? <p className="text-lead text-[#5c4651]">{s.summary}</p> : null}

              <div className="flex flex-wrap items-end gap-x-10 gap-y-5 rounded-[26px] bg-card p-6 text-ink shadow-[0_0_0_1px_var(--hairline),var(--sh-sm)]">
                <PriceTag service={s} large className="[&>span:last-child]:text-[var(--g)]" />
                {s.duration ? (
                  <p className="flex flex-col leading-tight">
                    <span className="text-[0.75rem] text-muted">{t("service.duration")}</span>
                    <span className="inline-flex items-center gap-2 text-[1.5rem] font-semibold text-[var(--g)]">
                      <Clock aria-hidden="true" className="size-5 text-accent-text" strokeWidth={1.5} /> {s.duration}
                    </span>
                  </p>
                ) : null}
                {s.priceNote ? <p className="w-full border-t border-line pt-4 text-[0.85rem] text-muted">{s.priceNote}</p> : null}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <BookButton service={service} variant="group" size="lg" className="sm:flex-1">
                  {t("btn.bookThisService")}
                </BookButton>
                {wa ? (
                  <Button href={wa} external variant="outline" size="lg" className="sm:flex-1">
                    <WhatsAppIcon className="size-5" /> {t("btn.enquireWhatsapp")}
                  </Button>
                ) : null}
              </div>
              <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[0.92rem] text-[#5c4651]">
                {PROMISES.map(({ Icon, text }) => (
                  <li key={text} className="inline-flex items-center gap-2">
                    <Icon aria-hidden="true" className="size-4 text-accent-text" strokeWidth={1.5} /> {t(text)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Details */}
      <section style={tint} className="section-y bg-bg">
        <div className="container-site grid gap-14 lg:grid-cols-[1fr_340px] lg:gap-16">
          <div className="flex min-w-0 flex-col gap-16">
            {s.description ? (
              <div className="flex flex-col gap-5">
                <SectionHead eyebrow={t("service.aboutEyebrow")} title={t("service.aboutTitle", { name: s.name.toLowerCase() })} />
                <div data-reveal className="flex flex-col gap-4 text-[1.03rem] leading-relaxed text-ink/85">
                  {paragraphs(s.description).filter((p) => p !== s.summary).map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </div>
            ) : null}

            {s.benefits.length ? (
              <div className="flex flex-col gap-6">
                <SectionHead eyebrow={t("service.benefitsEyebrow")} title={t("service.benefitsTitle")} />
                <ul className="grid gap-4 sm:grid-cols-2">
                  {s.benefits.map((b) => (
                    <li key={b} data-reveal className="flex gap-3 rounded-[22px] bg-[var(--g-soft)] p-5 text-[#2b1822]">
                      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--g)] text-white">
                        <Check aria-hidden="true" className="size-4" strokeWidth={2} />
                      </span>
                      <span className="text-[0.96rem] leading-relaxed">{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {s.includes.length ? (
              <div className="flex flex-col gap-6">
                <SectionHead eyebrow={t("service.includedEyebrow")} title={t("service.includedTitle")} />
                <ol className="relative ml-4 flex flex-col gap-0 border-l border-dashed border-[color-mix(in_oklab,var(--c-accent)_55%,transparent)] pl-8">
                  {s.includes.map((x, i) => (
                    <li key={x} data-reveal className="relative pb-6 last:pb-0">
                      <span className="absolute top-0 -left-[49px] inline-flex size-8 items-center justify-center rounded-full bg-[var(--g)] text-[0.95rem] font-semibold text-white">
                        {i + 1}
                      </span>
                      <p className="pt-1 text-[1rem]">{x}</p>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}

            {s.suitableFor.length ? (
              <div className="flex flex-col gap-6">
                <SectionHead eyebrow={t("service.suitableEyebrow")} title={t("service.suitableTitle")} />
                <ul className="flex flex-wrap gap-3">
                  {s.suitableFor.map((x) => (
                    <li key={x} className="inline-flex items-center gap-2 rounded-full bg-[var(--g-soft)] px-4 py-2.5 text-[0.95rem] text-[var(--g)]">
                      <UserRound aria-hidden="true" className="size-4" strokeWidth={1.5} /> {x}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {s.preparation || s.aftercare ? (
              <div className="grid gap-5 md:grid-cols-2">
                {[
                  [t("service.before"), s.preparation, Sparkles],
                  [t("service.after"), s.aftercare, Droplets],
                ]
                  .filter(([, t]) => t)
                  .map(([title, text, Icon]) => (
                    <article key={title} data-reveal className="flex flex-col gap-3 rounded-card bg-card p-7 shadow-[0_0_0_1px_var(--hairline),var(--sh-sm)]">
                      <Icon aria-hidden="true" className="size-6 text-accent-text" strokeWidth={1.4} />
                      <h2 className="font-display text-[1.6rem] font-semibold text-primary">{title}</h2>
                      <p className="text-[0.96rem] leading-relaxed text-muted">{text}</p>
                    </article>
                  ))}
              </div>
            ) : null}

            {s.faqs.length ? (
              <div className="flex flex-col gap-6">
                <SectionHead eyebrow={t("service.faqEyebrow")} title={t("service.faqTitle")} />
                <Accordion items={s.faqs.map((f, i) => ({ id: String(i), title: f.q, content: <p className="text-muted">{f.a}</p> }))} />
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-3 border-t border-line pt-8 text-[0.92rem]">
              <Link href={`/services/${s.category.slug}`} className="inline-flex items-center gap-2 font-medium text-primary hover:text-accent-text">
                <ArrowLeft aria-hidden="true" className="size-4" /> {t("service.back", { name: s.category.name })}
              </Link>
              {s.categorySlugs.length > 1 ? <span className="text-muted">· {t("service.alsoListed")}</span> : null}
            </div>
          </div>

          {/* Sticky booking card */}
          <aside className="lg:sticky lg:top-[calc(var(--header-h)+24px)] lg:self-start">
            <div className="flex flex-col gap-5 overflow-hidden rounded-[28px] bg-[var(--g)] p-7 text-white shadow-lg">
              <p className="font-script text-[1.9rem] leading-none text-[#FFE0B0]">{t("service.bookCardEyebrow")}</p>
              <p className="font-display text-[1.8rem] leading-tight">{s.name}</p>
              <PriceTag service={s} className="[&>span:first-child]:text-white/85 [&>span:last-child]:text-white" />
              <BookButton service={service} variant="onBand" size="lg" className="w-full">
                {t("btn.bookThisService")}
              </BookButton>
              {chrome.contact.phone ? (
                <a href={chrome.contact.phoneHref} className="inline-flex items-center justify-center gap-2 text-[0.9rem] text-white hover:underline">
                  <Phone aria-hidden="true" className="size-4" strokeWidth={1.5} /> {t("service.orCall", { phone: chrome.contact.phone })}
                </a>
              ) : null}
              <p className="border-t border-white/25 pt-4 text-[0.86rem] leading-relaxed text-white/90">
                {t("service.bookCardText")}
              </p>
            </div>
          </aside>
        </div>
      </section>

      {s.related.length ? (
        <section className="section-y overflow-hidden bg-surface">
          <div className="container-site flex flex-col gap-10">
            <SectionHead eyebrow={t("service.relatedEyebrow")} title={t("service.relatedTitle")} />
            <CardRail label={t("service.relatedTitle").replace(/\*/g, "")}>
              {s.related.map((r) => (
                <ServiceCard key={r.id} service={r} variant="poster" />
              ))}
            </CardRail>
          </div>
        </section>
      ) : null}

      <CtaBand data={await getSharedCta()} ctx={{ contact: chrome.contact }} />

      {/* Phones: price and booking always within reach */}
      <div
        data-book-bar
        style={tint}
        className="sticky bottom-0 z-40 flex items-center gap-4 border-t border-line bg-card px-4 py-3 shadow-[0_-12px_30px_-18px_rgb(0_0_0/0.35)] md:hidden"
      >
        <PriceTag service={s} className="[&>span:last-child]:text-[var(--g)]" />
        <BookButton service={service} variant="group" className="flex-1">
          {t("btn.bookNow")}
        </BookButton>
      </div>
    </>
  );
}
