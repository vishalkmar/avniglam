/**
 * Organization + BeautySalon (a LocalBusiness type) structured data, built only from the admin's
 * Business details, Social links and SEO settings, so the name, address and phone (NAP) match the
 * visible footer and contact page exactly. No ratings, prices or reviews are invented.
 */
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const to24 = (h, m, ap) => {
  let hour = Number(h) % 12;
  if (ap.toLowerCase() === "pm") hour += 12;
  return `${String(hour).padStart(2, "0")}:${m ?? "00"}`;
};

/**
 * Opening hours from the Business details text, only when it is a plain "every day, 8:00 am to 8:00 pm"
 * style sentence (anything else is left out rather than guessed).
 */
export function openingHours(text) {
  const m = /^(every day|daily|all days|monday to sunday)[,:]?\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)\s*(?:to|-|–)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)\.?$/i.exec((text ?? "").trim());
  if (!m) return null;
  return [{ "@type": "OpeningHoursSpecification", dayOfWeek: DAYS, opens: to24(m[2], m[3], m[4]), closes: to24(m[5], m[6], m[7]) }];
}

export function organizationGraph({ business, social, seo, url, priceFrom = null }) {
  const a = business.address ?? {};
  const phones = (business.phones ?? []).map((p) => p.number).filter(Boolean);
  const emails = (business.emails ?? []).map((e) => e.email).filter(Boolean);
  const sameAs = [...Object.values(social ?? {}), business.googleBusinessUrl].filter((v) => typeof v === "string" && v.startsWith("https://"));
  const orgId = `${url}/#organization`;
  const logo = `${url}/brand/avni-glam-logo.png`;
  const areas = (business.areaList ?? []).filter(Boolean);
  const city = business.address?.city;
  const hours = openingHours(business.hours);
  // A real sentence for search engines and AI answers: the SEO description first, the tagline as a fallback.
  const description = seo?.defaultDescription || business.tagline || undefined;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: business.name,
        ...(business.legalName ? { legalName: business.legalName } : {}),
        url,
        logo,
        ...(phones[0] ? { telephone: phones[0] } : {}),
        ...(emails[0] ? { email: emails[0] } : {}),
        ...(sameAs.length ? { sameAs } : {}),
      },
      {
        "@type": "BeautySalon",
        "@id": `${url}/#business`,
        parentOrganization: { "@id": orgId },
        name: business.name,
        description,
        url,
        logo,
        image: logo,
        ...(sameAs.length ? { sameAs } : {}),
        ...(priceFrom != null ? { priceRange: `From ₹${priceFrom.toLocaleString("en-IN")}` } : {}),
        ...(hours ? { openingHoursSpecification: hours } : {}),
        ...(phones.length ? { telephone: phones[0] } : {}),
        ...(emails.length ? { email: emails[0] } : {}),
        // A home-service brand may have no shop address; only real, filled-in parts are published.
        ...(a.line1 || a.city
          ? {
              address: {
                "@type": "PostalAddress",
                ...(a.line1 ? { streetAddress: [a.line1, a.line2].filter(Boolean).join(", ") } : {}),
                ...(a.city ? { addressLocality: a.city } : {}),
                ...(a.state ? { addressRegion: a.state } : {}),
                ...(a.pin ? { postalCode: a.pin } : {}),
                addressCountry: "IN",
              },
            }
          : {}),
        // Each real locality as a Place (with its city); the free-text sentence only when no list is set.
        ...(areas.length
          ? { areaServed: areas.map((name) => ({ "@type": "Place", name: city && !name.includes(city) ? `${name}, ${city}` : name })) }
          : business.serviceAreas
            ? { areaServed: business.serviceAreas }
            : {}),
        ...(business.googleBusinessUrl ? { hasMap: business.googleBusinessUrl } : {}),
        ...(business.gst ? { taxID: business.gst } : {}),
      },
    ],
  };
}
