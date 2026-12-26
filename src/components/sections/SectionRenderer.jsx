import { getFeaturedServices, getPackages, getServicesBySlugs, getTestimonials } from "@/lib/sections/data";
import { getSiteChrome } from "@/lib/site-chrome";
import { getMedia } from "@/lib/site-data";
import { styleProps } from "@/lib/style/css";
import { cn } from "@/lib/utils";

import { BridalJourney, GroupShowcaseSection, Offers, ServiceStories } from "./BridalSections";
import { CategoryBanner, CategoryFaq, CategoryGuide, CategoryRelated, CategoryServices } from "./CategorySections";
import {
  BannerStrip,
  ContactStrip,
  Divider,
  FeatureGrid,
  MapBlock,
  PriceList,
  QuoteSection,
  Spacer,
  TeamSection,
  VideoSection,
} from "./ExtraSections";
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
import { ServiceDetails, ServiceHero, ServiceRelated } from "./ServiceSections";
import {
  CategoryGroups,
  ContactDetails,
  FaqList,
  NotFoundBody,
  ServicesBrowserSection,
  SharedCta,
  TemplateBanner,
} from "./TemplateSections";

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
  featureGrid: FeatureGrid,
  video: VideoSection,
  team: TeamSection,
  priceList: PriceList,
  banner: BannerStrip,
  spacer: Spacer,
  divider: Divider,
  quote: QuoteSection,
  mapBlock: MapBlock,
  contactStrip: ContactStrip,
  sharedCta: SharedCta,
  templateBanner: TemplateBanner,
  servicesBrowser: ServicesBrowserSection,
  categoryGroups: CategoryGroups,
  contactDetails: ContactDetails,
  faqList: FaqList,
  notFoundBody: NotFoundBody,
  categoryBanner: CategoryBanner,
  categoryServices: CategoryServices,
  categoryGuide: CategoryGuide,
  categoryFaq: CategoryFaq,
  categoryRelated: CategoryRelated,
  serviceHero: ServiceHero,
  serviceDetails: ServiceDetails,
  serviceRelated: ServiceRelated,
};

/** Sections that draw their own background; the rest alternate ivory / blush down the page. */
const SELF_TONED = new Set([
  "banner",
  "spacer",
  "divider",
  "heroCarousel",
  "serviceStories",
  "offers",
  "bridalJourney",
  "pageHero",
  "howItWorks",
  "featuredPackages",
  "ctaBand",
  "philosophy",
  "sharedCta",
  "templateBanner",
  "servicesBrowser",
  "categoryGroups",
  "contactDetails",
  "faqList",
  "notFoundBody",
  "categoryBanner",
  "categoryServices",
  "categoryGuide",
  "categoryFaq",
  "categoryRelated",
  "serviceHero",
  "serviceDetails",
  "serviceRelated",
]);

/** Sticky scenes must stay laid out, or the scroll animation has nothing to follow. */
const STICKY = new Set(["bridalJourney", "featuredPackages", "categoryGroups", "faqList", "servicesBrowser", "serviceDetails"]);

/** Data sections render nothing without data; drop them first so the background rhythm stays right. */
const HAS_DATA = {
  popularServices: async (d) =>
    (d.pick === "chosen" && d.services?.length
      ? (await getServicesBySlugs(d.services)).length
      : (await getFeaturedServices(d.limit)).length) > 0,
  featuredPackages: async (d) =>
    (d.pick === "chosen" && d.services?.length
      ? (await getServicesBySlugs(d.services)).length
      : (await getPackages(d.limit)).length) > 0,
  testimonials: async (d) => (await getTestimonials(d.limit)).length > 0,
};

/**
 * Renders a page's sections in order. Backgrounds alternate automatically so editors can reorder
 * freely without two tinted bands touching.
 */
/** Library URLs for the background photos used by these styles, so the wrappers can print them. */
async function backgroundUrls(styles) {
  const ids = [...new Set(styles.map((s) => s?.background?.imageId).filter(Boolean))];
  const assets = await Promise.all(ids.map((id) => getMedia(id)));
  const map = new Map(assets.filter(Boolean).map((a) => [a.id, a.url]));
  return (id) => map.get(id);
}

/** A page's own style around its sections (Theme → Page → Section). */
export async function PageStyle({ style, children }) {
  if (!style) return children;
  const url = await backgroundUrls([style]);
  return (
    <div className="page-wrap" {...styleProps(style, url)}>
      {children}
    </div>
  );
}

export async function SectionRenderer({ sections, year, page, extra }) {
  const chrome = await getSiteChrome();
  const ctx = {
    business: chrome.business,
    contact: chrome.contact,
    year,
    page: page ?? { title: "", slug: "" },
    ...extra, // e.g. { category } on category pages
  };
  const present = await Promise.all(
    sections.map((s) => (HAS_DATA[s.type] ? HAS_DATA[s.type](s.data) : true)),
  );
  const visible = sections.filter((_, i) => present[i]);
  const url = await backgroundUrls(visible.map((s) => s.data?._style));
  let alt = 0;
  return visible.map((s, i) => {
    const Component = COMPONENTS[s.type];
    if (!Component) return null;
    const tone = SELF_TONED.has(s.type) ? undefined : alt++ % 2 === 0 ? "white" : "surface";
    // The first two sections are above the fold; later ones skip layout until scrolled near.
    return (
      <div
        key={s.id}
        id={s.data?._style?.anchor}
        data-sec={s.idx}
        data-sec-type={s.idx === undefined ? undefined : s.type}
        className={cn("sec-wrap", i > 2 && !STICKY.has(s.type) && "cv-auto")}
        {...styleProps(s.data?._style, url)}
      >
        <Component data={s.data} ctx={{ ...ctx, prev: visible[i - 1]?.type }} tone={tone} />
      </div>
    );
  });
}
