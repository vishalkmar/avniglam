import { Clock, House, Mail, MapPin, Phone } from "lucide-react";
import { Suspense } from "react";

import { CategoryCard } from "@/components/avni/CategoryCard";
import { PageBanner } from "@/components/avni/PageBanner";
import { ServicesBrowser, ServicesBrowserView } from "@/components/avni/ServicesBrowser";
import { ContactForm, ContactFormWithTopic } from "@/components/enquiry/ContactForm";
import { MapEmbed } from "@/components/enquiry/MapEmbed";
import { WhatsAppIcon } from "@/components/site/icons";
import { NotFoundContent } from "@/components/site/NotFoundContent";
import { Button } from "@/components/ui/Button";
import { Container, Section } from "@/components/ui/Layout";
import Link from "@/components/ui/SmartLink";
import { Accordion } from "@/components/ui/Tabs";
import { getCatalogue } from "@/lib/catalogue/data";
import { GROUPS, groupStyle } from "@/lib/catalogue/groups";
import { getGroups } from "@/lib/catalogue/groups-server";
import { getFaqs } from "@/lib/content/data";
import { getSharedCta } from "@/lib/pages";
import { iconFor } from "@/lib/sections/icons";
import { jsonLd } from "@/lib/seo/jsonLd";
import { getMedia } from "@/lib/site-data";
import { getSitePhotos } from "@/lib/site-photos";
import { getT } from "@/lib/texts/server";
import { FAQ_TOPICS } from "@/lib/validation/content";

import { CtaBand } from "./HomeSections";

/*
 * Data blocks of the template pages (Admin > Pages > Templates). Each renders what its fixed route used to
 * render, so a seeded template looks exactly like the old page; the settings only switch parts on and off.
 * Wording comes from Site texts; a banner text typed on the page wins over the site text.
 */

const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

/** Booking band from the home page, edited once there. */
export async function SharedCta({ ctx }) {
  return <CtaBand data={await getSharedCta()} ctx={ctx} />;
}

/** Site texts used when a banner text is left empty on the page. */
const BANNER_TEXTS = {
  categories: { eyebrow: "categories.eyebrow", title: "categories.title", intro: "categories.intro" },
  contact: { eyebrow: "contact.eyebrow", title: "contact.title", intro: "contact.intro" },
  faq: { eyebrow: "faq.eyebrow", title: "faq.title", intro: "faq.intro" },
};

/** Banner of the categories, contact and FAQ templates. */
export async function TemplateBanner({ data, ctx }) {
  const key = ctx.page.slug;
  const [t, photos, { categories, services }, asset] = await Promise.all([
    getT(),
    getSitePhotos(),
    key === "categories" ? getCatalogue() : { categories: [], services: [] },
    data.imageId ? getMedia(data.imageId) : null,
  ]);
  const vars = { brand: ctx.business.name, categories: categories.length, services: services.length };
  const text = (field) => (data[field] ? fill(data[field], vars) : t(BANNER_TEXTS[key][field], vars));
  const own = asset
    ? { asset }
    : key === "categories"
      ? { photos: photos.categoriesBanner }
      : key === "contact"
        ? { image: photos.contactBanner }
        : {};
  const { contact } = ctx;
  return (
    <PageBanner
      crumbs={[{ label: ctx.page.title }]}
      eyebrow={text("eyebrow")}
      title={text("title")}
      intro={text("intro")}
      {...own}
    >
      {key === "contact" && data.showButtons ? (
        <div className="flex flex-wrap gap-3">
          {contact.whatsappHref ? (
            <Button href={contact.whatsappHref} external size="lg">
              <WhatsAppIcon className="size-5" /> {t("contact.whatsappButton")}
            </Button>
          ) : null}
          {contact.phone ? (
            <Button href={contact.phoneHref} variant="outline" size="lg">
              <Phone aria-hidden="true" /> {t("contact.callButton", { phone: contact.phone })}
            </Button>
          ) : null}
        </div>
      ) : null}
    </PageBanner>
  );
}

/** /services: category list beside the cards, with search and type tabs. */
export async function ServicesBrowserSection({ data }) {
  const [{ categories, services }, t, groups] = await Promise.all([getCatalogue(), getT(), getGroups()]);
  const lean = categories.map(({ slug, name, group }) => ({ slug, name, group }));
  const opts = { categories: lean, services, showSearch: data.showSearch, showTabs: data.showTabs, groups: groups.map(({ key, name }) => ({ key, name })) };
  return (
    <section className="bg-bg pt-8 pb-16 md:pt-10 md:pb-24" aria-labelledby="page-title">
      <div className="container-site">
        <h1 id="page-title" className="sr-only">
          {t("services.h1")}
        </h1>
        <Suspense fallback={<ServicesBrowserView {...opts} />}>
          <ServicesBrowser {...opts} />
        </Suspense>
      </div>
    </section>
  );
}

/** /categories: every category in its group, with a jump bar. */
export async function CategoryGroups({ data }) {
  const [{ categories }, t, all] = await Promise.all([getCatalogue(), getT(), getGroups()]);
  const groups = all.map((g) => ({
    ...g,
    categories: categories.filter((c) => c.group === g.key),
  })).filter((g) => g.categories.length);
  return (
    <>
      {data.showJumpBar ? (
        <nav
          aria-label="Groups"
          className="sticky top-[var(--header-h)] z-30 border-b border-line bg-[color-mix(in_oklab,var(--c-bg)_90%,transparent)] backdrop-blur-lg"
        >
          <div className="container-site -mx-0 no-scrollbar flex gap-2 overflow-x-auto py-3">
            {groups.map((g) => (
              <Link
                key={g.key}
                href={`#${g.slug}`}
                className="shrink-0 rounded-full px-4 py-2 text-[0.88rem] text-ink/80 ring-1 ring-line hover:bg-blush hover:text-primary"
              >
                {g.name} <span className="text-muted tabular-nums">{g.categories.length}</span>
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
      {groups.map((g) => {
        const Icon = iconFor(g.icon);
        return (
          <section
            key={g.key}
            id={g.slug}
            style={groupStyle(g.key)}
            className="scroll-mt-[calc(var(--header-h)+70px)] border-b border-line bg-bg section-y"
          >
            <div className="container-site flex flex-col gap-8">
              <div data-reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div className="flex items-start gap-4">
                  <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-full bg-[var(--g)] text-white">
                    <Icon aria-hidden="true" className="size-6" strokeWidth={1.3} />
                  </span>
                  <div className="flex flex-col gap-2">
                    <h2 className="text-h2 text-[var(--g)]">{g.name}</h2>
                    {data.showGroupText ? <p className="max-w-2xl text-muted">{g.text}</p> : null}
                  </div>
                </div>
                {data.showCount ? (
                  <p className="font-display text-[1.1rem] text-accent-text italic">
                    {t("categories.groupCount", { count: g.categories.reduce((a, c) => a + c.count, 0) })}
                  </p>
                ) : null}
              </div>
              <ul className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {g.categories.map((c) => (
                  <li key={c.slug}>
                    <CategoryCard category={c} className="h-full" />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      })}
    </>
  );
}

function Tile({ icon: Icon, title, children }) {
  return (
    <li className="flex gap-4 rounded-card bg-card p-5 shadow-[0_0_0_1px_var(--hairline),var(--sh-xs)]">
      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-blush text-primary">
        <Icon aria-hidden="true" className="size-5" strokeWidth={1.5} />
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="text-[0.7rem] font-medium tracking-[0.24em] text-muted uppercase">{title}</h2>
        <div className="text-[0.98rem] break-words text-ink">{children}</div>
      </div>
    </li>
  );
}

/** /contact: tiles, map and the WhatsApp form, in the order and with the fields set on the page. */
export async function ContactDetails({ data, ctx }) {
  const t = await getT();
  const { business, contact } = ctx;
  const a = business.address;
  const address = [
    a.line1,
    a.line2,
    [a.city, a.pin].filter(Boolean).join(" "),
    a.state !== a.city ? a.state : "",
  ]
    .filter(Boolean)
    .join(", ");
  const query = encodeURIComponent(address);
  const showMap = data.showMap && Boolean(business.mapUrl || a.line1);
  const tiles = {
    phone: contact.phone ? (
      <Tile key="phone" icon={Phone} title={t("contact.phone")}>
        <a href={contact.phoneHref} className="hover:text-primary">
          {contact.phone}
        </a>
      </Tile>
    ) : null,
    whatsapp: contact.whatsappHref ? (
      <Tile key="whatsapp" icon={WhatsAppIcon} title={t("contact.whatsapp")}>
        <a
          href={contact.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-primary"
        >
          {t("contact.chat")}
        </a>
      </Tile>
    ) : null,
    email: contact.email ? (
      <Tile key="email" icon={Mail} title={t("contact.email")}>
        <a href={`mailto:${contact.email}`} className="hover:text-primary">
          {contact.email}
        </a>
      </Tile>
    ) : null,
    hours: business.hours ? (
      <Tile key="hours" icon={Clock} title={t("contact.hours")}>
        {business.hours}
      </Tile>
    ) : null,
    address: address ? (
      <Tile key="address" icon={MapPin} title={t("contact.address")}>
        {address}
      </Tile>
    ) : null,
    areas: business.serviceAreas ? (
      <Tile key="areas" icon={House} title={t("contact.areas")}>
        {business.serviceAreas}
      </Tile>
    ) : null,
  };
  const list = data.tiles.map((k) => tiles[k]).filter(Boolean);
  const side = list.length || showMap;
  const form = {
    whatsapp: contact.whatsapp,
    brand: business.name,
    fields: data.formFields,
    closing: data.waClosing,
  };
  return (
    <section className="bg-bg section-y">
      <div
        className={
          side && data.showForm
            ? "container-site grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-14"
            : "container-site max-w-3xl"
        }
      >
        {side ? (
          <div className="flex flex-col gap-6">
            {list.length ? <ul className="flex flex-col gap-3">{list}</ul> : null}
            {showMap ? (
              <MapEmbed
                embedUrl={business.mapUrl || `https://www.google.com/maps?q=${query}&output=embed`}
                openUrl={`https://www.google.com/maps/dir/?api=1&destination=${query}`}
                address={address}
              />
            ) : null}
          </div>
        ) : null}
        {data.showForm ? (
          <div className="rounded-card bg-card p-6 shadow-[0_0_0_1px_var(--hairline),var(--sh-md)] md:p-10">
            <h2 className="mb-6 font-display text-[2rem] leading-tight text-primary">
              {t("contact.formTitle")}
            </h2>
            <Suspense fallback={<ContactForm {...form} />}>
              <ContactFormWithTopic {...form} />
            </Suspense>
          </div>
        ) : null}
      </div>
    </section>
  );
}

const topicId = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/** /faq: questions grouped by topic, with FAQPage structured data. */
export async function FaqList({ data }) {
  const [faqs, t] = await Promise.all([getFaqs(), getT()]);
  const groups = FAQ_TOPICS.map((topic) => ({ topic, items: faqs.filter((f) => f.topic === topic) })).filter(
    (g) => g.items.length,
  );
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
  const topics = data.showTopics && groups.length > 0;
  return (
    <Section>
      <Container
        className={topics ? "grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] lg:gap-16" : "max-w-4xl"}
      >
        {topics ? (
          <nav aria-label={t("a11y.faqTopics")} className="lg:sticky lg:top-24 lg:self-start">
            <ul className="flex flex-wrap gap-2 lg:flex-col">
              {groups.map((g) => (
                <li key={g.topic}>
                  <a
                    href={`#faq-${topicId(g.topic)}`}
                    className="inline-flex h-10 items-center rounded-full px-4 text-sm text-ink ring-1 ring-line hover:bg-blush hover:text-primary lg:ring-0"
                  >
                    {g.topic}{" "}
                    <span className="ml-2 text-[0.75rem] text-muted tabular-nums">{g.items.length}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
        <div className="flex flex-col gap-12">
          {groups.length ? (
            groups.map((g) => (
              <section
                key={g.topic}
                id={`faq-${topicId(g.topic)}`}
                aria-labelledby={`faq-${topicId(g.topic)}-title`}
                className="flex scroll-mt-28 flex-col gap-4"
              >
                <h2 id={`faq-${topicId(g.topic)}-title`} className="text-h3">
                  {g.topic}
                </h2>
                <Accordion items={g.items.map((f) => ({ id: f.id, title: f.question, content: f.answer }))} />
              </section>
            ))
          ) : (
            <p className="text-muted">{t("faq.empty")}</p>
          )}
        </div>
      </Container>
      {faqs.length ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      ) : null}
    </Section>
  );
}

/** 404 body. */
export function NotFoundBody({ data }) {
  return <NotFoundContent showSearch={data.showSearch} showGroups={data.showGroups} />;
}
