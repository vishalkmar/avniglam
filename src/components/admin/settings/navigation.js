/** Shared, serializable navigation for the settings index and individual editors. */
export const SETTINGS_GROUPS = [
  {
    title: "Site information",
    description: "Manage the details your customers see across the website.",
    keys: ["business", "header", "social", "footer", "topbar"],
  },
  {
    title: "Content & discovery",
    description: "Organise website images, service groups and search results.",
    keys: ["photos", "groups", "seo"],
  },
  {
    title: "Advanced settings",
    description: "Website availability, analytics and account protection.",
    keys: ["analytics", "maintenance", "uploads", "enquiries", "abuse"],
  },
];

export const SETTINGS_LABELS = {
  business: "Business & contact details",
  header: "Logo & header",
  social: "Social media links",
};

export const SETTINGS_SECTIONS = {
  business: [
    {
      title: "Business identity",
      description: "Your business name and the introduction used across the website.",
      names: ["name", "legalName", "tagline", "gst"],
    },
    {
      title: "Contact details",
      description:
        "The first phone number and email are used in the website header, footer and contact page.",
      names: ["phones", "emails", "whatsapp", "hours"],
    },
    {
      title: "Location & service areas",
      description: "Help customers find you and check where home visits are available.",
      names: ["address", "serviceAreas", "areaList", "bookingNote", "mapUrl", "googleBusinessUrl"],
    },
  ],
  header: [
    {
      title: "Logo & brand",
      description: "Upload your logo and choose how your brand appears in the website header.",
      names: ["logoLightId", "logoDarkId", "logoText", "logoSize", "logoTracking", "showTagline"],
    },
    {
      title: "Navigation & booking",
      description: "Manage the header buttons and navigation behaviour.",
      names: [
        "showWhatsApp",
        "ctaText",
        "ctaHref",
        "showCall",
        "sticky",
        "showSearch",
        "bg",
        "scrolledBg",
        "ink",
        "ctaBg",
        "ctaInk",
      ],
    },
    {
      title: "Floating contact buttons",
      description: "Choose the contact shortcuts shown while customers browse.",
      names: [
        "floatingCall",
        "floatingWhatsApp",
        "floatingSide",
        "floatingLabel",
        "floatingBg",
        "floatingInk",
      ],
    },
  ],
  seo: [
    {
      title: "Search appearance",
      description: "Default titles and descriptions. Individual pages can override these.",
      names: ["siteName", "titleTemplate", "defaultTitle", "defaultDescription"],
    },
    {
      title: "Website icon & sharing image",
      description: "Manage the browser icon and image used when a link is shared.",
      names: ["faviconId", "ogImageId"],
    },
    {
      title: "Search verification",
      description: "Connect your webmaster accounts and set crawler preferences.",
      names: ["googleVerification", "bingVerification", "blockAiCrawlers"],
    },
  ],
};

/** Keep newly introduced fields visible even if their section has not been configured yet. */
export function settingsSections(key, fields) {
  const groups = SETTINGS_SECTIONS[key];
  if (!groups) return [{ title: "Details", fields }];
  const used = new Set(groups.flatMap((group) => group.names));
  const sections = groups
    .map(({ names, ...section }) => ({
      ...section,
      fields: fields.filter((field) => names.includes(field.name)),
    }))
    .filter((section) => section.fields.length);
  const extra = fields.filter((field) => !used.has(field.name));
  return extra.length ? [...sections, { title: "Other options", fields: extra }] : sections;
}
