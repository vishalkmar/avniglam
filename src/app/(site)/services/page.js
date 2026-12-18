import { Suspense } from "react";

import { ServicesBrowser, ServicesBrowserView } from "@/components/avni/ServicesBrowser";
import { CtaBand } from "@/components/sections/HomeSections";
import { getCatalogue } from "@/lib/catalogue/data";
import { SECTIONS } from "@/lib/sections/registry";
import { getSiteChrome } from "@/lib/site-chrome";

export const metadata = {
  title: "All Beauty Services at Home",
  description:
    "Explore facials, makeup, hair, waxing, threading, nails, massage and bridal packages, all done at your home. Search, filter by category and book in a minute.",
  alternates: { canonical: "/services" },
};

/** /services — categories beside the service cards, from the first screen, with search and type filters. */
export default async function ServicesPage() {
  const [{ categories, services }, chrome] = await Promise.all([getCatalogue(), getSiteChrome()]);
  const lean = categories.map(({ slug, name, group }) => ({ slug, name, group }));
  return (
    <>
      <section className="bg-bg pt-8 pb-16 md:pt-10 md:pb-24" aria-labelledby="page-title">
        <div className="container-site">
          <h1 id="page-title" className="sr-only">
            All beauty services at home
          </h1>
          <Suspense fallback={<ServicesBrowserView categories={lean} services={services} />}>
            <ServicesBrowser categories={lean} services={services} />
          </Suspense>
        </div>
      </section>
      <CtaBand data={SECTIONS.ctaBand.defaults} ctx={{ contact: chrome.contact }} />
    </>
  );
}
