import { ArrowRight } from "lucide-react";

import { AnyImage } from "@/components/avni/AnyImage";
import { CardRail } from "@/components/avni/CardRail";
import { GroupShowcase } from "@/components/avni/GroupShowcase";
import { OfferCarousel } from "@/components/avni/OfferCarousel";
import { resolvePhoto } from "@/components/avni/Photo";
import { ScrollStory } from "@/components/avni/ScrollStory";
import { Accent, plainTitle, SectionHead } from "@/components/avni/Title";
import { Button } from "@/components/ui/Button";
import Link from "@/components/ui/SmartLink";
import { getCatalogue } from "@/lib/catalogue/data";
import { groupBySlug, GROUPS } from "@/lib/catalogue/groups";
import { getGroups } from "@/lib/catalogue/groups-server";
import { getSitePhotos } from "@/lib/site-photos";
import { headEl } from "@/lib/style/element";
import { cn } from "@/lib/utils";

/** Round photo links under the hero, in a swipeable row. */
/** Circle size choices of the Service stories section (phase 9). */
const CIRCLES = {
  small: "basis-[24%] sm:basis-[16%] md:basis-[12%] lg:basis-[9%]",
  medium: "basis-[30%] sm:basis-[20%] md:basis-[15%] lg:basis-[11.5%]",
  large: "basis-[40%] sm:basis-[28%] md:basis-[20%] lg:basis-[15%]",
};

export async function ServiceStories({ data }) {
  const ring = /^#[0-9a-fA-F]{6}$/.test(data.ringColor ?? "") ? { background: data.ringColor } : undefined;
  const items = await Promise.all(data.items.map(async (s) => ({ ...s, photo: await resolvePhoto(s.imageId, s.stock) })));
  return (
    <section className="bg-bg pt-12 pb-2 md:pt-16" aria-label={data.title || "Categories"}>
      <div className="container-site flex flex-col gap-5">
        {data.title ? <h2 className="text-center font-display text-[clamp(1.5rem,1.2rem+1.2vw,2.2rem)]">{data.title}</h2> : null}
        <CardRail label={data.title || "Categories"} controls={false} slideClassName={CIRCLES[data.circleSize] ?? CIRCLES.medium}>
          {items.map((s) => (
            <Link key={s.label} href={s.href} className="group flex flex-col items-center gap-3 text-center">
              <span className="relative block aspect-square w-full rounded-full bg-[conic-gradient(from_210deg,#B97F45,#8C1846,#E9B872,#8C1846,#B97F45)] p-[3px]" style={ring}>
                <span className="relative block size-full overflow-hidden rounded-full border-[3px] border-bg">
                  <AnyImage
                    asset={s.photo.asset}
                    stock={s.photo.stock}
                    sizes="130px"
                    className="transition-transform duration-700 motion-safe:group-hover:scale-110"
                  />
                </span>
              </span>
              <span className="text-[0.92rem] leading-tight font-medium group-hover:text-primary">{s.label}</span>
            </Link>
          ))}
        </CardRail>
      </div>
    </section>
  );
}

/** Offer banners written by the owner in Admin > Pages > Home > Offers. */
export async function Offers({ data }) {
  const groups = await getGroups();
  const items = await Promise.all(
    data.items.map(async (o) => {
      const p = await resolvePhoto(o.imageId, o.stock);
      const g = groups.find((x) => x.slug === o.colour) ?? groups.find((x) => x.key === "FACE_SKIN");
      return { badge: o.badge, title: o.title, text: o.text, price: o.price, cta: o.cta, tint: g.tint, soft: g.soft, image: { src: p.src, alt: p.alt } };
    }),
  );
  return (
    <section id="offers" className="section-y scroll-mt-24 overflow-hidden bg-petal">
      <div className="flex flex-col gap-8">
        <div className="container-site">
          <SectionHead el={headEl(data)} eyebrow={data.eyebrow} title={data.title} intro={data.intro} align="center" />
        </div>
        <OfferCarousel items={items} label={plainTitle(data.title) || "Offers"} />
      </div>
    </section>
  );
}

/** Six coloured tabs with photos and a price menu, filled from the catalogue. */
export async function GroupShowcaseSection({ data, tone }) {
  const [{ services }, photos, list] = await Promise.all([getCatalogue(), getSitePhotos(), getGroups()]);
  const groups = list.map((g) => {
    const list = services
      .filter((s) => s.category.group === g.key)
      .sort((a, b) => Number(b.featured) - Number(a.featured));
    return {
      key: g.key,
      name: g.name,
      text: g.text,
      tint: g.tint,
      soft: g.soft,
      href: `/categories#${g.slug}`,
      images: photos.groups[g.key],
      services: list
        .slice(0, data.perGroup)
        .map((s) => ({ slug: s.slug, name: s.name, duration: s.duration, price: s.showPrice ? s.priceFrom : null })),
    };
  }).filter((g) => g.services.length);
  if (!groups.length) return null;
  return (
    <section className={cn("section-y overflow-hidden", tone === "surface" ? "bg-surface" : "bg-bg")}>
      <div className="container-site flex flex-col gap-10">
        <SectionHead el={headEl(data)} eyebrow={data.eyebrow} title={data.title} intro={data.intro} align="center" />
        <GroupShowcase groups={groups} />
      </div>
    </section>
  );
}

/** The bride's timeline as a scroll story. */
export async function BridalJourney({ data }) {
  const steps = await Promise.all(
    data.steps.map(async (s) => {
      const p = await resolvePhoto(s.imageId, s.stock);
      return { when: s.when, title: s.title, text: s.text, image: { src: p.src, alt: p.alt } };
    }),
  );
  return (
    <section className="relative isolate bg-primary text-primary-ink [overflow:clip]">
      <div className="container-site section-y">
        <div className="flex flex-col items-center gap-4 pb-10 text-center">
          {data.eyebrow ? <p className="font-script text-eyebrow-script [font-size:calc(var(--fs-eyebrow,1.9rem)*1.25)] text-[#FFD9A0]">{data.eyebrow}</p> : null}
          <h2 className="max-w-3xl text-h2 text-white">
            <Accent text={data.title} className="text-[#FFD9A0]" />
          </h2>
          {data.intro ? <p className="max-w-xl text-[1.08rem] text-white/90">{data.intro}</p> : null}
        </div>
        <ScrollStory steps={steps} />
        {data.cta.text && data.cta.href ? (
          <div className="flex justify-center pt-12">
            <Button href={data.cta.href} variant="onBand" size="lg">
              {data.cta.text} <ArrowRight aria-hidden="true" />
            </Button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
