import { getFeaturedServices, getPackages, getTestimonials } from "@/lib/sections/data";
import { getSiteChrome } from "@/lib/site-chrome";

import { BridalJourney, GroupShowcaseSection, Offers, ServiceStories } from "./BridalSections";
import {
  CategoryGridSection,
  CtaBand,
  Faq,
  FeaturedPackages,
  GalleryShowcase,
  HeroCarouselSection,
  HowItWorks,
  PopularServices,
  Testimonials,
  WhyChoose,
} from "./HomeSections";
import { MissionVision, PageHero, Philosophy, RichText, StorySplit, ValuesGrid } from "./PageSections";

/** type -> component. Keys must match src/lib/sections/registry.js */
const COMPONENTS = {
  heroCarousel: HeroCarouselSection,
  serviceStories: ServiceStories,
  offers: Offers,
  groupShowcase: GroupShowcaseSection,
  bridalJourney: BridalJourney,
  popularServices: PopularServices,
  categoryGrid: CategoryGridSection,
  whyChoose: WhyChoose,
  howItWorks: HowItWorks,
  featuredPackages: FeaturedPackages,
  galleryShowcase: GalleryShowcase,
  testimonials: Testimonials,
  faq: Faq,
  ctaBand: CtaBand,
  pageHero: PageHero,
  storySplit: StorySplit,
  missionVision: MissionVision,
  valuesGrid: ValuesGrid,
  philosophy: Philosophy,
  richText: RichText,
};

/** Sections that draw their own background; the rest alternate ivory / blush down the page. */
const SELF_TONED = new Set(["heroCarousel", "serviceStories", "offers", "bridalJourney", "pageHero", "howItWorks", "featuredPackages", "ctaBand", "philosophy"]);

/** Sticky scenes must stay laid out, or the scroll animation has nothing to follow. */
const STICKY = new Set(["bridalJourney", "featuredPackages"]);

/** Data sections render nothing without data; drop them first so the background rhythm stays right. */
const HAS_DATA = {
  popularServices: async (d) => (await getFeaturedServices(d.limit)).length > 0,
  featuredPackages: async (d) => (await getPackages(d.limit)).length > 0,
  testimonials: async () => (await getTestimonials()).length > 0,
};

/**
 * Renders a page's sections in order. Backgrounds alternate automatically so editors can reorder
 * freely without two tinted bands touching.
 */
export async function SectionRenderer({ sections, year, page }) {
  const chrome = await getSiteChrome();
  const ctx = {
    business: chrome.business,
    contact: chrome.contact,
    year,
    page: page ?? { title: "", slug: "" },
  };
  const present = await Promise.all(sections.map((s) => (HAS_DATA[s.type] ? HAS_DATA[s.type](s.data) : true)));
  const visible = sections.filter((_, i) => present[i]);
  let alt = 0;
  return visible.map((s, i) => {
    const Component = COMPONENTS[s.type];
    if (!Component) return null;
    const tone = SELF_TONED.has(s.type) ? undefined : alt++ % 2 === 0 ? "white" : "surface";
    // The first two sections are above the fold; later ones skip layout until scrolled near.
    return (
      <div key={s.id} className={i > 2 && !STICKY.has(s.type) ? "cv-auto" : undefined}>
        <Component data={s.data} ctx={{ ...ctx, prev: visible[i - 1]?.type }} tone={tone} />
      </div>
    );
  });
}
