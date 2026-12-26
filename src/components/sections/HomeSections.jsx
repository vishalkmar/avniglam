import { ArrowRight, Check } from "lucide-react";

import { AnyImage } from "@/components/avni/AnyImage";
import { BookButton } from "@/components/avni/BookButton";
import { CardRail } from "@/components/avni/CardRail";
import { CategoryExplorer } from "@/components/avni/CategoryExplorer";
import { HeroCarousel } from "@/components/avni/HeroCarousel";
import { Photo, resolvePhoto } from "@/components/avni/Photo";
import { PriceTag, ServiceCard } from "@/components/avni/ServiceCard";
import { StackedCards } from "@/components/avni/StackedCards";
import { TestimonialSlider } from "@/components/avni/TestimonialSlider";
import { Accent, SectionHead } from "@/components/avni/Title";
import { WhatsAppIcon } from "@/components/site/icons";
import { Button } from "@/components/ui/Button";
import Link from "@/components/ui/SmartLink";
import { Accordion } from "@/components/ui/Tabs";
import { getCatalogue } from "@/lib/catalogue/data";
import { GROUPS, groupStyle } from "@/lib/catalogue/groups";
import { getGroups } from "@/lib/catalogue/groups-server";
import { getFeaturedServices, getGalleryItems, getPackages, getServicesBySlugs, getTestimonials } from "@/lib/sections/data";
import { iconFor } from "@/lib/sections/icons";
import { imageForService } from "@/lib/stockImages";
import { el, headEl } from "@/lib/style/element";
import { getT } from "@/lib/texts/server";
import { cn } from "@/lib/utils";

const tone = (t) => (t === "surface" ? "bg-surface" : "bg-bg");
const hasCta = (c) => Boolean(c?.text && c?.href);

/* ------------------------------------------------------------------ hero */
export async function HeroCarouselSection({ data }) {
  const slides = await Promise.all(
    data.slides.map(async (s) => {
      const p = await resolvePhoto(s.imageId, s.stock);
      const at = (f) => el(data, `slides.${data.slides.indexOf(s)}.${f}`);
      return { ...s, image: { src: p.src, alt: p.alt }, el: { eyebrow: at("eyebrow"), title: at("title"), text: at("text"), primary: at("primaryCta.text"), secondary: at("secondaryCta.text") } };
    }),
  );
  const trust = data.trustPoints.length ? (
    <div className="relative z-20 -mt-7 md:absolute md:inset-x-0 md:bottom-0 md:mt-0">
      <div className="container-site">
        <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 rounded-t-[28px] bg-bg px-6 py-4 text-[0.86rem] text-ink/80 shadow-[0_-12px_40px_-20px_rgb(0_0_0/0.4)] md:justify-between md:px-10 md:py-5">
          {data.trustPoints.map((p, i) => {
            const Icon = iconFor(p.icon);
            return (
              <li key={i} className="inline-flex items-center gap-2.5">
                <span className="inline-flex size-8 items-center justify-center rounded-full bg-blush text-accent-text">
                  <Icon aria-hidden="true" className="size-4" strokeWidth={1.5} />
                </span>
                {p.label}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  ) : null;
  return (
    <HeroCarousel
      slides={slides}
      autoplay={data.autoplay}
      show3d={data.show3d}
      trust={trust}
      badge={data.showBadge === false ? null : { text: data.badgeText, center: data.badgeCenter }}
      showInset={data.showInset !== false}
    />
  );
}

/* ------------------------------------------------------------------ popular services */
export async function PopularServices({ data, tone: t }) {
  const services = data.pick === "chosen" && data.services?.length ? await getServicesBySlugs(data.services) : await getFeaturedServices(data.limit);
  if (!services.length) return null;
  return (
    <section className={cn("section-y overflow-hidden", tone(t))}>
      <div className="container-site flex flex-col gap-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHead el={headEl(data)} eyebrow={data.eyebrow} title={data.title} intro={data.intro} />
          {hasCta(data.cta) ? (
            <Button href={data.cta.href} variant="outline" className="shrink-0 self-start md:self-end">
              {data.cta.text} <ArrowRight aria-hidden="true" />
            </Button>
          ) : null}
        </div>
        <CardRail
          label={data.title.replace(/\*/g, "")}
          autoScroll={data._style?.carousel?.auto ?? true}
          speed={data._style?.carousel?.speed}
          controls={data._style?.carousel?.arrows ?? true}
        >
          {services.map((s) => (
            <ServiceCard key={s.id} service={s} variant="poster" labels={data._style?.card?.labels} />
          ))}
        </CardRail>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ categories */
export async function CategoryGridSection({ data, tone: t }) {
  const [{ categories }, groups] = await Promise.all([getCatalogue(), getGroups()]);
  if (!categories.length) return null;
  return (
    <section id="categories" className={cn("section-y", tone(t))}>
      <div className="container-site flex flex-col gap-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHead el={headEl(data)} eyebrow={data.eyebrow} title={data.title} intro={data.intro} />
          {hasCta(data.cta) ? (
            <Link href={data.cta.href} className="inline-flex shrink-0 items-center gap-2 text-[0.95rem] font-medium text-primary hover:text-accent-text">
              {data.cta.text} <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          ) : null}
        </div>
        <CategoryExplorer
          showTabs={data.showTabs}
          groups={groups.map(({ key, name }) => ({ key, name }))}
          categories={categories.map((c) => ({
            slug: c.slug,
            name: c.name,
            tagline: c.tagline,
            group: c.group,
            count: c.count,
            image: c.image,
          }))}
        />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ why choose */
export function WhyChoose({ data, tone: t }) {
  return (
    <section className={cn("section-y overflow-hidden", tone(t))}>
      <div className="container-site grid items-center gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div data-reveal className="relative isolate mx-auto w-full max-w-[480px] lg:mx-0">
          <div className="relative aspect-[4/5] overflow-hidden arch frame-gold shadow-lg">
            <Photo imageId={data.imageId} stock={data.stock} sizes="(max-width: 1024px) 90vw, 40vw" />
          </div>
          {data.showBadge !== false && (data.badgeNumber || data.badgeText) ? (
            <div className="absolute -bottom-6 -left-2 flex items-center gap-3 rounded-card bg-card px-5 py-4 shadow-lg ring-1 ring-hairline sm:-left-8">
              {data.badgeNumber ? <span className="font-display text-[2.6rem] leading-none text-primary">{data.badgeNumber}</span> : null}
              {data.badgeText ? <span className="max-w-[9rem] text-[0.8rem] leading-tight text-muted">{data.badgeText}</span> : null}
            </div>
          ) : null}
        </div>
        <div className="flex flex-col gap-10">
          <SectionHead el={headEl(data)} eyebrow={data.eyebrow} title={data.title} intro={data.intro} />
          <ul className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
            {data.items.map((item, i) => {
              const Icon = iconFor(item.icon);
              return (
                <li key={i} data-reveal className="group flex gap-4">
                  <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-blush text-primary ring-1 ring-[color-mix(in_oklab,var(--c-accent)_30%,transparent)] transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-ink">
                    <Icon aria-hidden="true" className="size-5" strokeWidth={1.4} />
                  </span>
                  <span className="flex flex-col gap-1.5">
                    <h3 className="font-display text-[1.3rem] leading-tight font-semibold text-primary">{item.title}</h3>
                    <p className="text-[0.93rem] leading-relaxed text-muted">{item.text}</p>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ how it works */
export function HowItWorks({ data }) {
  return (
    <section className="section-y bg-petal">
      <div className="container-site flex flex-col gap-14">
        <SectionHead el={headEl(data)} eyebrow={data.eyebrow} title={data.title} intro={data.intro} align="center" />
        <ol className="relative grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          <span aria-hidden="true" className="absolute top-10 right-[12%] left-[12%] hidden h-px border-t border-dashed border-[color-mix(in_oklab,var(--c-accent)_60%,transparent)] lg:block" />
          {data.steps.map((s, i) => {
            const Icon = iconFor(s.icon);
            return (
              <li key={i} data-reveal className="relative flex flex-col items-center gap-4 text-center">
                <span className="relative inline-flex size-20 items-center justify-center rounded-full bg-card text-primary shadow-md ring-1 ring-hairline">
                  <Icon aria-hidden="true" className="size-7" strokeWidth={1.3} />
                  <span className="absolute -top-1 -right-1 inline-flex size-8 items-center justify-center rounded-full bg-primary font-display text-[0.95rem] text-primary-ink">
                    {i + 1}
                  </span>
                </span>
                <h3 className="font-display text-[1.45rem] leading-tight font-semibold text-primary">{s.title}</h3>
                <p className="max-w-[260px] text-[0.93rem] leading-relaxed text-muted">{s.text}</p>
              </li>
            );
          })}
        </ol>
        {hasCta(data.cta) ? (
          <div className="flex justify-center">
            <Button href={data.cta.href} size="lg">
              {data.cta.text}
            </Button>
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ packages */
export async function FeaturedPackages({ data }) {
  const packages = data.pick === "chosen" && data.services?.length ? await getServicesBySlugs(data.services, { withIncludes: true }) : await getPackages(data.limit);
  if (!packages.length) return null;
  return (
    <section className="relative section-y bg-band text-band-ink [overflow:clip]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(40%_50%_at_10%_0%,color-mix(in_oklab,var(--c-accent)_20%,transparent),transparent_70%),radial-gradient(40%_50%_at_100%_100%,color-mix(in_oklab,var(--c-primary)_35%,transparent),transparent_70%)]" />
      <div className="relative container-site flex flex-col gap-12">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHead el={headEl(data)} eyebrow={data.eyebrow} title={data.title} intro={data.intro} onBand />
          {hasCta(data.cta) ? (
            <Button href={data.cta.href} variant="onBandOutline" className="shrink-0 self-start md:self-end">
              {data.cta.text} <ArrowRight aria-hidden="true" />
            </Button>
          ) : null}
        </div>
        {/* Each package stays fully in view for a while, then the next one slides over it. */}
        <StackedCards className="flex flex-col gap-8 md:gap-[38vh]">
          {packages.map((p, i) => (
            <li
              key={p.id}
              className="stack-item md:sticky"
              style={{ top: `calc(var(--header-h) + ${16 + i * 14}px)`, ...groupStyle(GROUPS.at(-1 - (i % GROUPS.length)).key) }}
            >
              <article className="stack-card grid overflow-hidden rounded-[var(--card-radius,32px)] bg-[var(--card-bg,var(--g-soft))] text-[var(--card-ink,#2b1822)] shadow-[0_-18px_50px_-20px_rgb(0_0_0/0.55)] md:grid-cols-[0.9fr_1.1fr]">
                <div className="relative min-h-[260px] overflow-hidden md:min-h-[400px]">
                  <AnyImage
                    asset={p.image}
                    stock={imageForService(p)}
                    sizes="(max-width: 768px) 92vw, 560px"
                    className="object-[50%_25%]"
                  />
                </div>
                <div className="flex flex-col gap-5 p-7 md:justify-center md:p-10">
                  <p data-card-part="category" className="font-medium text-[var(--g)]">
                    {p.category.name}
                  </p>
                  <h3 className="font-display text-[clamp(1.8rem,1.3rem+1.6vw,2.8rem)] leading-tight">
                    <Link href={`/service/${p.slug}`} className="hover:text-[var(--g)]">
                      {p.name}
                    </Link>
                  </h3>
                  {p.summary ? (
                    <p data-card-part="summary" className="max-w-lg text-[1rem] leading-relaxed opacity-80">
                      {p.summary}
                    </p>
                  ) : null}
                  {p.includes?.length ? (
                    <ul className="grid gap-x-6 gap-y-2.5 text-[0.94rem] lg:grid-cols-2">
                      {p.includes.slice(0, 6).map((x) => (
                        <li key={x} className="flex gap-2">
                          <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[var(--g)]" strokeWidth={2.2} /> {x}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <div className="flex flex-wrap items-end gap-4 pt-2">
                    <span data-card-part="price" className="mr-auto">
                      <PriceTag service={p} large className="[&>span:first-child]:text-[#5c4651] [&>span:last-child]:text-[var(--g)]" />
                    </span>
                    <Link
                      data-card-part="details"
                      href={`/service/${p.slug}`}
                      className="inline-flex h-12 items-center rounded-full px-6 font-medium text-[var(--g)] shadow-[inset_0_0_0_1.5px_var(--g)] hover:bg-white/60"
                    >
                      {data._style?.card?.labels?.details || "View Details"}
                    </Link>
                    <span data-card-part="book">
                      <BookButton service={p} variant="group">
                        {data._style?.card?.labels?.book || "Book package"}
                      </BookButton>
                    </span>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </StackedCards>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ gallery */
/** 8 photos fill a 4-column grid exactly: one large, one wide, six small. */
const MOSAIC = ["md:col-span-2 md:row-span-2", "", "", "", "", "md:col-span-2", "", ""];

export async function GalleryShowcase({ data, tone: t }) {
  let items = [];
  if (data.useLibrary) {
    const lib = await getGalleryItems();
    items = lib.slice(0, 8).map((g) => ({ key: g.id, asset: g.media, stock: null, caption: g.caption, tag: g.category }));
  }
  if (!items.length) {
    items = await Promise.all(
      data.items.map(async (it, i) => {
        const p = await resolvePhoto(it.imageId, it.stock);
        return { key: `s${i}`, asset: p.asset, stock: p.stock, caption: it.caption, tag: it.tag };
      }),
    );
  }
  if (!items.length) return null;
  const tags = data.showMarquee === false ? [] : data.marquee?.length ? data.marquee : [...new Set(items.map((i) => i.tag).filter(Boolean))];
  return (
    <section className={cn("section-y overflow-hidden", tone(t))}>
      <div className="container-site flex flex-col gap-10">
        <SectionHead el={headEl(data)} eyebrow={data.eyebrow} title={data.title} intro={data.intro} align="center" />
        <ul className="grid auto-rows-[160px] grid-flow-row-dense grid-cols-2 gap-3 sm:auto-rows-[200px] md:grid-cols-4 md:gap-4">
          {items.map((it, i) => (
            <li key={it.key} className={cn("photo-open group relative overflow-hidden rounded-[26px]", MOSAIC[i % MOSAIC.length])}>
              <AnyImage
                asset={it.asset}
                stock={it.stock}
                sizes="(max-width: 768px) 50vw, 33vw"
                className="transition-transform duration-[1.4s] ease-out motion-safe:group-hover:scale-110"
              />
              <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_50%,rgb(20_10_14/0.7))] opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
              <span className="absolute inset-x-4 bottom-4 flex flex-col text-white">
                {it.tag ? <span className="text-[0.82rem] text-white/90">{it.tag}</span> : null}
                {it.caption ? <span className="font-display text-[1.2rem] leading-tight">{it.caption}</span> : null}
              </span>
            </li>
          ))}
        </ul>
        {tags.length > 2 ? (
          <div aria-hidden="true" className="relative -mx-4 overflow-hidden border-y border-line py-5">
            <div className="marquee gap-10 font-display text-[1.6rem] text-primary/70 italic">
              {[...tags, ...tags, ...tags, ...tags].map((tg, i) => (
                <span key={i} className="flex items-center gap-10 whitespace-nowrap">
                  {tg} <span className="size-1.5 rounded-full bg-accent" />
                </span>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ testimonials */
export async function Testimonials({ data, tone: t }) {
  const items = await getTestimonials(data.limit);
  if (!items.length) return null;
  return (
    <section className={cn("section-y", tone(t))}>
      <div className="container-site flex flex-col gap-10">
        <SectionHead el={headEl(data)} eyebrow={data.eyebrow} title={data.title} intro={data.intro} />
        <TestimonialSlider items={items} />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ FAQ */
export function Faq({ data, tone: t }) {
  if (!data.items.length) return null;
  return (
    <section className={cn("section-y", tone(t))}>
      <div className="container-site grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHead el={headEl(data)} eyebrow={data.eyebrow} title={data.title} intro={data.intro} />
          <div className="mt-8 hidden lg:block">
            {data.buttonText && data.buttonHref ? (
              <Button href={data.buttonHref} variant="outline">
                {data.buttonText}
              </Button>
            ) : null}
          </div>
        </div>
        <Accordion items={data.items.map((it, i) => ({ id: String(i), title: it.q, content: <p className="text-muted">{it.a}</p> }))} />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ CTA */
export async function CtaBand({ data, ctx }) {
  const tx = await getT();
  const e = { ...headEl(data), text: el(data, "text"), cta: el(data, "cta.text") };
  return (
    <section className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <Photo imageId={data.imageId} stock={data.stock} sizes="100vw" className="object-[50%_30%]" />
        <span className="cta-overlay absolute inset-0 bg-[linear-gradient(90deg,rgb(28_14_19/0.88),rgb(28_14_19/0.55)_60%,rgb(28_14_19/0.35))]" />
      </div>
      <div className="container-site flex min-h-[460px] flex-col items-start justify-center gap-6 py-20 text-white md:min-h-[520px]">
        {data.eyebrow && !e.eyebrow.hidden ? (
          <p data-reveal className="font-script text-eyebrow-script [font-size:calc(var(--fs-eyebrow,1.9rem)*1.25)] text-[#FFD9A0]" style={e.eyebrow.style}>
            {data.eyebrow}
          </p>
        ) : null}
        <h2 data-reveal className={cn("max-w-3xl text-display text-white [&_em]:text-[color-mix(in_oklab,var(--c-accent)_55%,white)]", e.title.hidden && "sr-only")} style={e.title.style}>
          <Accent text={data.title} />
        </h2>
        {data.text && !e.text.hidden ? (
          <p data-reveal className="max-w-xl text-[1.1rem] text-white/80" style={e.text.style}>
            {data.text}
          </p>
        ) : null}
        <div data-reveal className="mt-2 flex flex-wrap gap-3">
          {hasCta(data.cta) && !e.cta.hidden ? (
            <Button href={data.cta.href} variant="onBand" size="lg" style={e.cta.style}>
              {data.cta.text}
            </Button>
          ) : null}
          {data.showWhatsApp && ctx.contact.whatsappHref ? (
            <Button href={ctx.contact.whatsappHref} external variant="onBandOutline" size="lg">
              <WhatsAppIcon className="size-5" /> {tx("btn.enquireWhatsapp")}
            </Button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
