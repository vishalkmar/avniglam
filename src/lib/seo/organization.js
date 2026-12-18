/**
 * Organization + BeautySalon (a LocalBusiness type) structured data, built only from the admin's
 * Business details, Social links and SEO settings, so the name, address and phone (NAP) match the
 * visible footer and contact page exactly. No ratings, prices or reviews are invented.
 */
export function organizationGraph({ business, social, seo, url }) {
  const a = business.address ?? {};
  const phones = (business.phones ?? []).map((p) => p.number).filter(Boolean);
  const emails = (business.emails ?? []).map((e) => e.email).filter(Boolean);
  const sameAs = [...Object.values(social ?? {}), business.googleBusinessUrl].filter((v) => typeof v === "string" && v.startsWith("https://"));
  const orgId = `${url}/#organization`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: business.name,
        ...(business.legalName ? { legalName: business.legalName } : {}),
        url,
        ...(phones[0] ? { telephone: phones[0] } : {}),
        ...(emails[0] ? { email: emails[0] } : {}),
        ...(sameAs.length ? { sameAs } : {}),
      },
      {
        "@type": "BeautySalon",
        "@id": `${url}/#business`,
        parentOrganization: { "@id": orgId },
        name: business.name,
        description: business.tagline || seo?.defaultDescription || undefined,
        url,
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
        ...(business.serviceAreas ? { areaServed: business.serviceAreas } : {}),
        ...(business.googleBusinessUrl ? { hasMap: business.googleBusinessUrl } : {}),
        ...(business.gst ? { taxID: business.gst } : {}),
      },
    ],
  };
}
