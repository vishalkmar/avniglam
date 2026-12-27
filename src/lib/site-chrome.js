import "server-only";

import { cacheLife } from "next/cache";

import { analyticsIds } from "@/lib/analytics";
import { getCatalogue } from "@/lib/catalogue/data";
import { GROUPS } from "@/lib/catalogue/groups";
import { getGroups } from "@/lib/catalogue/groups-server";
import { getMedia, getMenu, getSetting } from "@/lib/site-data";
import { whatsappHref } from "@/lib/whatsapp";

/**
 * Everything the public top bar, header, mega menu and footer need, in one call.
 * All values come from admin settings and menus — nothing is hard-coded in the components.
 */
export async function getSiteChrome() {
  const [
    business,
    topbar,
    header,
    footer,
    social,
    analytics,
    headerMenu,
    megaMenu,
    quickLinks,
    serviceLinks,
    legalLinks,
  ] = await Promise.all([
    getSetting("business"),
    getSetting("topbar"),
    getSetting("header"),
    getSetting("footer"),
    getSetting("social"),
    getSetting("analytics"),
    getMenu("HEADER"),
    getMenu("MEGA"),
    getMenu("FOOTER_QUICK"),
    getMenu("FOOTER_SERVICES"),
    getMenu("FOOTER_LEGAL"),
  ]);
  const [catalogue, GROUPS] = await Promise.all([getCatalogue(), getGroups()]);
  // Mega menu: the admin's group order and labels (Menus > Services mega menu), categories from the catalogue.
  const groups = (megaMenu.length ? megaMenu : GROUPS.map((g) => ({ label: g.name, href: `/categories#${g.slug}` })))
    .map((item) => {
      const slug = item.href.split("#")[1] ?? "";
      const group = GROUPS.find((g) => g.slug === slug);
      return {
        label: item.label,
        href: item.href,
        icon: group?.icon ?? "sparkles",
        categories: group
          ? catalogue.categories
              .filter((c) => c.group === group.key)
              .map((c) => ({ label: c.name, href: `/services/${c.slug}`, count: c.count }))
          : [],
      };
    });
  const [logoLight, logoDark] = await Promise.all([
    getMedia(header.logoLightId),
    getMedia(header.logoDarkId),
  ]);
  const phone = business.phones?.[0]?.number ?? "";
  const email = business.emails?.[0]?.email ?? "";
  return {
    business,
    topbar,
    header,
    footer,
    social,
    // The cookie banner shows whenever any analytics would load (Tag Manager, GA4 or Clarity).
    analyticsEnabled: Object.values(analyticsIds(analytics)).some(Boolean),
    menus: {
      header: headerMenu,
      mega: megaMenu,
      quick: quickLinks,
      services: serviceLinks,
      groups,
      legal: legalLinks,
    },
    logo: { light: logoLight, dark: logoDark },
    contact: {
      phone,
      phoneHref: phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : "",
      email,
      whatsapp: business.whatsapp ?? "",
      whatsappHref: whatsappHref(business.whatsapp, `Hi ${business.name}, I would like to book a beauty service at home.`),
    },
  };
}

/** Current year for the copyright line, cached for a day (no request-time clock read in components). */
export async function currentYear() {
  "use cache";
  try {
    cacheLife("days");
  } catch {
    /* outside Next */
  }
  return new Date().getFullYear();
}
