import { Suspense } from "react";

import { CardRail } from "@/components/avni/CardRail";
import { PageBanner } from "@/components/avni/PageBanner";
import { ServiceCard } from "@/components/avni/ServiceCard";
import { ServicesBrowser } from "@/components/avni/ServicesBrowser";
import { SectionHead } from "@/components/avni/Title";
import { CtaBand } from "@/components/sections/HomeSections";
import { getCatalogue } from "@/lib/catalogue/data";
import { getFeaturedServices } from "@/lib/sections/data";
import { SECTIONS } from "@/lib/sections/registry";
import { getSiteChrome } from "@/lib/site-chrome";
import { STOCK } from "@/lib/stockImages";

export const metadata = {
  title: "All Beauty Services at Home",
  description:
    "Explore facials, makeup, hair, waxing, threading, nails, massage and bridal packages, all done at your home. Search, filter by category and book in a minute.",
  alternates: { canonical: "/services" },
};

/** Static first paint: every service in order, before the filters hydrate. */
function Fallback({ services }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {services.slice(0, 12).map((s) => (
        <li key={s.id}>
          <ServiceCard service={s} />
        </li>
      ))}
    </ul>
  );
}

/** /services — the full service catalogue with search, category and type filters. */
export default async function ServicesPage() {
  const [{ categories, services }, chrome, popular] = await Promise.all([getCatalogue(), getSiteChrome(), getFeaturedServices(10)]);
  const lean = categories.map(({ slug, name, group }) => ({ slug, name, group }));
  return (
    <>
      <PageBanner
        crumbs={[{ label: "All services" }]}
        eyebrow="Service menu"
        title="Explore all *beauty services*"
        intro="Every service below is done at your home by an AVNI beautician. Search by name, choose a category, and send a booking request when you are ready."
        photos={[STOCK.brideGoldVeil, STOCK.facialGlow, STOCK.nailsFrench]}
      >
        <dl className="mt-2 flex flex-wrap gap-x-10 gap-y-4">
          {[
            [services.length, "services"],
            [categories.length, "categories"],
            ["At home", "every visit"],
          ].map(([v, l]) => (
            <div key={l} className="flex flex-col">
              <dt className="order-2 text-[0.9rem] text-muted">{l}</dt>
              <dd className="font-display text-[2.2rem] leading-none text-primary">{v}</dd>
            </div>
          ))}
        </dl>
      </PageBanner>
      {popular.length ? (
        <section className="overflow-hidden bg-bg pt-14 md:pt-20">
          <div className="container-site flex flex-col gap-6">
            <SectionHead eyebrow="Start here" title="Popular *services*" />
            <CardRail label="Popular services">
              {popular.map((s) => (
                <ServiceCard key={s.id} service={s} variant="poster" />
              ))}
            </CardRail>
          </div>
        </section>
      ) : null}
      <section className="section-y bg-bg" aria-label="All services">
        <div className="container-site">
          <Suspense fallback={<Fallback services={services} />}>
            <ServicesBrowser categories={lean} services={services} />
          </Suspense>
        </div>
      </section>
      <CtaBand data={SECTIONS.ctaBand.defaults} ctx={{ contact: chrome.contact }} />
    </>
  );
}
