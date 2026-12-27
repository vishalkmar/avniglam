import { GROUPS } from "@/lib/catalogue/groups";
import { ICON_OPTIONS } from "@/lib/sections/icons";
/**
 * Admin form layout for each settings key. Validation comes from src/lib/settings/schemas.js.
 * Hints are written for the site owner, not for developers.
 */
export const SETTINGS_FIELDS = {
  groups: {
    description: "The six groups the categories sit in: name, line of text, icon, colours and order. Empty fields keep the built-in value. Colours change every card, banner and button of that group.",
    fields: GROUPS.map((g) => ({
      name: g.key,
      label: g.name,
      type: "group",
      fields: [
        { name: "name", label: "Name", maxLength: 40, placeholder: g.name },
        { name: "order", label: "Order (0 comes first)", type: "number" },
        { name: "text", label: "Line of text", maxLength: 200, wide: true, placeholder: g.text },
        { name: "icon", label: "Icon", type: "select", options: [{ value: "", label: `As now (${g.icon})` }, ...ICON_OPTIONS] },
        { name: "tint", label: `Strong colour (now ${g.tint})`, type: "color", hint: "Buttons and prices. Keep it dark enough for white text." },
        { name: "soft", label: `Soft colour (now ${g.soft})`, type: "color", hint: "Banner and panel backgrounds." },
      ],
    })),
  },
  business: {
    description:
      "Brand and contact details shown in the top bar, footer, contact page, booking forms and structured data for Google.",
    fields: [
      {
        name: "name",
        label: "Trading name",
        required: true,
        hint: "Used across the site, e.g. Avni Glam.",
      },
      { name: "legalName", label: "Registered name", hint: "Optional, e.g. as on your GST or shop registration." },
      { name: "tagline", label: "Tagline", wide: true },
      { name: "gst", label: "GSTIN", hint: "Optional, 15 characters." },
      {
        name: "address",
        label: "Address (optional for a home-service brand)",
        type: "group",
        fields: [
          { name: "line1", label: "Line 1" },
          { name: "line2", label: "Line 2" },
          { name: "city", label: "City" },
          { name: "pin", label: "PIN code" },
          { name: "state", label: "State" },
          { name: "country", label: "Country" },
        ],
      },
      {
        name: "phones",
        label: "Phone numbers",
        type: "repeater",
        itemLabel: "phone",
        max: 6,
        hint: "The first number is used for the Call buttons.",
        fields: [
          { name: "label", label: "Label", placeholder: "Bookings" },
          { name: "number", label: "Number", type: "tel", placeholder: "+91 98765 43210" },
        ],
      },
      {
        name: "emails",
        label: "Email addresses",
        type: "repeater",
        itemLabel: "email",
        max: 6,
        hint: "The first email is shown in the top bar and footer.",
        fields: [
          { name: "label", label: "Label", placeholder: "Bookings" },
          { name: "email", label: "Email", type: "email" },
        ],
      },
      {
        name: "whatsapp",
        label: "WhatsApp number",
        hint: "Digits with country code, e.g. 919876543210. Used by every “Enquire on WhatsApp” button. Leave empty to hide.",
      },
      { name: "hours", label: "Working hours" },
      {
        name: "serviceAreas",
        label: "Areas you visit",
        type: "textarea",
        rows: 2,
        hint: "Localities and cities your team travels to. Shown on the contact and booking pages.",
      },
      {
        name: "areaList",
        label: "Areas, one by one",
        type: "tags",
        wide: true,
        placeholder: "Type an area and press Enter",
        hint: "The same areas as a list (e.g. Jagat Puri, Krishna Nagar). Google and AI assistants read this. Only areas you really visit.",
      },
      { name: "bookingNote", label: "Booking note", wide: true, hint: "Short line shown on booking forms." },
      {
        name: "mapUrl",
        label: "Google Maps embed link",
        wide: true,
        hint: 'Google Maps > Share > Embed a map > copy only the link inside src="...".',
      },
      {
        name: "googleBusinessUrl",
        label: "Google Business Profile link",
        wide: true,
        placeholder: "https://maps.app.goo.gl/...",
        hint: "From the profile: Share > Copy link. Shown on the contact page and given to search engines. Keep the name, address and phone here exactly as on the profile.",
      },
    ],
  },
  photos: {
    description: "Photos that are not tied to one service: the four photos of each service group, the categories page banner and the contact page banner.",
    fields: [
      {
        name: "groups",
        label: "Service group photos",
        hint: "Up to four per group. Used on category page banners, the small photos on service pages and the home page group tabs.",
        type: "group",
        columns: 1,
        fields: [
          { name: "FACE_SKIN", label: "Face & Skin", type: "repeater", itemLabel: "photo", max: 4, fields: [{ name: "imageId", label: "Photo", type: "media", folder: "pages" }] },
          { name: "MAKEUP", label: "Makeup & Draping", type: "repeater", itemLabel: "photo", max: 4, fields: [{ name: "imageId", label: "Photo", type: "media", folder: "pages" }] },
          { name: "HAIR", label: "Hair", type: "repeater", itemLabel: "photo", max: 4, fields: [{ name: "imageId", label: "Photo", type: "media", folder: "pages" }] },
          { name: "BODY", label: "Waxing & Body", type: "repeater", itemLabel: "photo", max: 4, fields: [{ name: "imageId", label: "Photo", type: "media", folder: "pages" }] },
          { name: "NAILS", label: "Hands, Feet & Nails", type: "repeater", itemLabel: "photo", max: 4, fields: [{ name: "imageId", label: "Photo", type: "media", folder: "pages" }] },
          { name: "PACKAGES", label: "Bridal & Packages", type: "repeater", itemLabel: "photo", max: 4, fields: [{ name: "imageId", label: "Photo", type: "media", folder: "pages" }] },
        ],
      },
      { name: "categoriesBanner", label: "Categories page banner", type: "repeater", itemLabel: "photo", max: 3, fields: [{ name: "imageId", label: "Photo", type: "media", folder: "pages" }] },
      { name: "contactBanner", label: "Contact page banner", type: "media", folder: "pages" },
    ],
  },
  topbar: {
    description: "The thin strip above the header.",
    fields: [
      { name: "enabled", label: "Show the top bar", type: "checkbox" },
      { name: "showPhone", label: "Phone number", type: "checkbox" },
      { name: "showEmail", label: "Email address", type: "checkbox" },
      { name: "showGst", label: "GSTIN", type: "checkbox" },
      { name: "showHours", label: "Working hours", type: "checkbox" },
      {
        name: "message",
        label: "Short message",
        wide: true,
        hint: "Up to 90 characters, e.g. Beauty services at home. Book on WhatsApp or call us.",
      },
      { name: "showWhatsApp", label: "WhatsApp link", type: "checkbox" },
      { name: "showOnPhone", label: "Show the top bar on phones", type: "checkbox" },
      { name: "bg", label: "Background colour", type: "color", hint: "Empty: the theme's dark band colour." },
      { name: "ink", label: "Text colour", type: "color" },
    ],
  },
  header: {
    description: "Logo, the main button and how the header behaves when the page scrolls.",
    fields: [
      {
        name: "logoLightId",
        label: "Logo for light backgrounds",
        type: "media",
        folder: "logos",
        hint: "PNG or WEBP with a transparent background, about 400 px wide.",
      },
      {
        name: "logoDarkId",
        label: "Logo for dark backgrounds",
        type: "media",
        folder: "logos",
        hint: "Used in the footer and in dark mode. Optional.",
      },
      { name: "logoText", label: "Text logo", required: true, hint: "Shown when no logo image is uploaded." },
      { name: "showTagline", label: "Small line under the text logo", type: "checkbox", hint: "The words are in Site texts (Header)." },
      { name: "logoSize", label: "Logo size (px, 0 = standard)", type: "number" },
      { name: "logoTracking", label: "Letter spacing of the text logo (0-40)", type: "number" },
      { name: "bg", label: "Header background", type: "color", hint: "Empty: the page background." },
      { name: "scrolledBg", label: "Header background after scrolling", type: "color" },
      { name: "ink", label: "Menu text colour", type: "color" },
      { name: "ctaBg", label: "Button colour", type: "color" },
      { name: "ctaInk", label: "Button text colour", type: "color" },
      { name: "showWhatsApp", label: "WhatsApp icon in the header", type: "checkbox" },
      { name: "ctaText", label: "Button text", required: true },
      {
        name: "ctaHref",
        label: "Button link",
        required: true,
        hint: "A page path like /contact, /book or a full https:// link.",
      },
      { name: "showCall", label: "Show a Call button next to it", type: "checkbox" },
      { name: "sticky", label: "Keep the header visible while scrolling", type: "checkbox" },
      { name: "showSearch", label: "Show service search", type: "checkbox" },
      {
        name: "floatingCall",
        label: "Floating Call button on phones",
        type: "checkbox",
        hint: "A small button at the bottom corner of the screen on mobile.",
      },
      {
        name: "floatingWhatsApp",
        label: "Floating WhatsApp button",
        type: "checkbox",
        hint: "Shown only when a WhatsApp number is set in Business details.",
      },
      { name: "floatingSide", label: "Floating buttons side", type: "select", options: [{ value: "right", label: "Right" }, { value: "left", label: "Left" }] },
      { name: "floatingLabel", label: "Show the words next to the WhatsApp icon (desktop)", type: "checkbox" },
      { name: "floatingBg", label: "Floating button colour", type: "color" },
      { name: "floatingInk", label: "Floating button text colour", type: "color" },
    ],
  },
  footer: {
    description:
      "Footer text, colours and which columns show. The links are edited in the Menus tab; contact details come from Business details.",
    fields: [
      { name: "aboutText", label: "About text", type: "textarea", rows: 3 },
      {
        name: "bottomText",
        label: "Copyright line",
        hint: "The current year is added automatically in front.",
      },
      { name: "showGst", label: "Show GSTIN in the footer", type: "checkbox" },
      { name: "showQuick", label: "Quick links column", type: "checkbox" },
      { name: "showPopular", label: "Popular column", type: "checkbox" },
      { name: "showCategories", label: "Categories column", type: "checkbox" },
      { name: "showContact", label: "Contact column", type: "checkbox" },
      { name: "showSocial", label: "Social media icons", type: "checkbox" },
      { name: "bg", label: "Footer background", type: "color", hint: "Empty: the theme's dark band colour." },
      { name: "ink", label: "Footer text colour", type: "color" },
      { name: "accent", label: "Footer icon colour", type: "color" },
    ],
  },
  social: {
    description: "Links appear as icons in the footer. Empty fields are hidden.",
    fields: [
      { name: "instagram", label: "Instagram", type: "url", placeholder: "https://www.instagram.com/..." },
      { name: "facebook", label: "Facebook", type: "url" },
      { name: "youtube", label: "YouTube", type: "url" },
      { name: "pinterest", label: "Pinterest", type: "url" },
      { name: "x", label: "X (Twitter)", type: "url" },
    ],
  },
  seo: {
    description: "Defaults for search engines and link previews. Each page can override these.",
    fields: [
      { name: "siteName", label: "Site name", required: true },
      {
        name: "titleTemplate",
        label: "Title template",
        required: true,
        hint: "%s is replaced by the page title, e.g. %s | Avni Glam, Delhi.",
      },
      {
        name: "defaultTitle",
        label: "Home page title",
        wide: true,
        required: true,
        hint: "Up to about 60 characters is best.",
      },
      {
        name: "defaultDescription",
        label: "Default description",
        type: "textarea",
        rows: 3,
        hint: "About 150 characters. Shown under the title in Google.",
      },
      {
        name: "ogImageId",
        label: "Default share image",
        type: "media",
        folder: "pages",
        hint: "1200 x 630 px. Used when a page has no image of its own.",
      },
      {
        name: "faviconId",
        label: "Favicon",
        type: "media",
        folder: "logos",
        hint: "Square PNG, at least 512 x 512 px.",
      },
      {
        name: "googleVerification",
        label: "Google Search Console code",
        hint: 'Only the content="..." value of the meta tag.',
      },
      {
        name: "bingVerification",
        label: "Bing Webmaster code",
        hint: 'Only the content="..." value of the meta tag.',
      },
      {
        name: "blockAiCrawlers",
        label: "Ask AI crawlers not to read the site",
        type: "checkbox",
        wide: true,
        hint: "Adds GPTBot, CCBot, ClaudeBot, Google-Extended and similar to robots.txt. Search engines are not affected. Well-behaved crawlers follow it; others are slowed by the rate limits.",
      },
    ],
  },
  analytics: {
    description: "Visitor statistics. Scripts load only after a visitor accepts analytics cookies.",
    fields: [
      { name: "ga4Id", label: "Google Analytics 4 measurement ID", placeholder: "G-XXXXXXXXXX" },
      { name: "clarityId", label: "Microsoft Clarity project ID" },
    ],
  },
  maintenance: {
    description:
      "Show a short notice instead of the website while big changes are made. Signed-in admins still see the site.",
    fields: [
      {
        name: "enabled",
        label: "Turn on maintenance mode",
        type: "checkbox",
        hint: "Visitors see the notice below. Search engines are told to come back later.",
      },
      { name: "title", label: "Title", wide: true, required: true },
      { name: "message", label: "Message", type: "textarea", rows: 3 },
    ],
  },
  uploads: {
    description:
      "Upload limits for the media library. They can be lowered, never raised above 5 MB for images and 10 MB for PDFs.",
    fields: [
      { name: "imageMaxMB", label: "Largest image (MB)", type: "number", step: 0.5 },
      { name: "pdfMaxMB", label: "Largest PDF (MB)", type: "number", step: 1 },
      {
        name: "imageFormats",
        label: "Image formats allowed",
        type: "checklist",
        wide: true,
        hint: "Switch off formats you do not want uploaded. SVG and other formats are never accepted.",
        options: [
          { value: "jpg", label: "JPG" },
          { value: "png", label: "PNG" },
          { value: "webp", label: "WebP" },
          { value: "avif", label: "AVIF" },
        ],
      },
      { name: "allowPdf", label: "Allow PDF uploads (price lists, brochures)", type: "checkbox", wide: true },
    ],
  },
  abuse: {
    description:
      "How often one visitor may use the forms, search and API, and addresses that are refused outright. Limits can only be set within safe ranges.",
    fields: [
      { name: "formsPerHour", label: "Form sends per visitor per hour", type: "number", hint: "Enquiry and newsletter forms. 1 to 20." },
      { name: "searchPerMinute", label: "Searches per visitor per minute", type: "number", hint: "10 to 120." },
      { name: "uploadsPerHour", label: "Uploads per admin per hour", type: "number", hint: "5 to 100." },
      { name: "apiPerMinute", label: "API calls per visitor per minute (all)", type: "number", hint: "60 to 1000." },
      {
        name: "blockedIps",
        label: "Blocked IP addresses and ranges",
        type: "tags",
        wide: true,
        placeholder: "203.0.113.7 or 203.0.113.0/24 (Enter after each)",
        hint: "These addresses get a plain refusal on every page and API. Ranges wider than /8 (IPv4) or /16 (IPv6) are not accepted.",
      },
    ],
  },
  enquiries: {
    description:
      "Who is told about new enquiries, and what is treated as spam. Spam is kept in the inbox under “Spam” so nothing is lost.",
    fields: [
      {
        name: "notifyEmails",
        label: "Send new enquiries to",
        type: "tags",
        wide: true,
        placeholder: "sales@example.com (Enter after each)",
        hint: "Leave empty to use the default admin email from Security.",
      },
      {
        name: "acknowledge",
        label: "Send customers a “we received your enquiry” email",
        type: "checkbox",
        wide: true,
      },
      {
        name: "assignedOnly",
        label: "Editors and viewers see only enquiries assigned to them",
        type: "checkbox",
        wide: true,
        hint: "Super admins always see every enquiry. Unassigned enquiries stay with the super admins until assigned.",
      },
      { name: "blockedEmails", label: "Blocked email addresses", type: "tags", wide: true },
      {
        name: "blockedDomains",
        label: "Blocked email domains",
        type: "tags",
        wide: true,
        placeholder: "e.g. spam-domain.com",
      },
      {
        name: "blockedWords",
        label: "Blocked words in messages",
        type: "tags",
        wide: true,
        hint: "Enquiries containing these words go straight to Spam.",
      },
    ],
  },
};
