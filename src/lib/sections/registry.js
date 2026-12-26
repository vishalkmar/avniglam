import "../validation/zodConfig.js";

import { z } from "zod";

import { GROUPS } from "../catalogue/groups.js";
import { safeHref } from "../settings/schemas.js";
import { STOCK } from "../stockImages.js";
import { elementStylesSchema, sectionStyleSchema } from "../style/schema.js";
import { CONTACT_TILE_LABELS, CONTACT_TILES, FORM_FIELD_KEYS, FORM_FIELD_LABELS, FORM_FIELDS_DEFAULT } from "./contact-fields.js";
import { ICON_KEYS, ICON_OPTIONS } from "./icons.js";

/**
 * Section registry: type -> label, strict Zod schema, real default copy and the admin form layout.
 * Pure module — used by the admin page editor, the API, the seed and the public renderer.
 * Rendering components live in src/components/sections, keyed by the same type.
 *
 * Photos: every photo field has an uploaded image (`imageId`, from the media library) and a stock
 * fallback (`stock`, one of the bundled photos). An upload always wins.
 */

const t = (max, msg = "Too long.") =>
  z
    .string()
    .trim()
    .max(max, msg)
    .refine((v) => !/[<>]/.test(v), "Cannot contain < or >.");
const req = (max, msg) => t(max).refine((v) => v.length > 0, msg);
const cta = z.strictObject({ text: t(40), href: safeHref });
const mediaId = z
  .string()
  .regex(/^c[a-z0-9]{20,32}$/)
  .nullable()
  .default(null);
const icon = z.enum(ICON_KEYS);

export const STOCK_KEYS = Object.keys(STOCK);

export { CONTACT_TILES, FORM_FIELD_KEYS, FORM_FIELDS_DEFAULT } from "./contact-fields.js";
export const STOCK_OPTIONS = STOCK_KEYS.map((k) => ({ value: k, label: STOCK[k].alt }));
const stock = (fallback) => z.enum(STOCK_KEYS).default(fallback);

const heading = { eyebrow: t(80), title: t(160), intro: t(500) };
const headingFields = [
  { name: "eyebrow", label: "Eyebrow (small label above the title)" },
  { name: "title", label: "Title", wide: true, hint: "Wrap one or two words in *stars* to show them in elegant italics." },
  { name: "intro", label: "Intro text", type: "textarea", rows: 2 },
];
const ctaFields = (name, label) => ({
  name,
  label,
  type: "group",
  fields: [
    { name: "text", label: "Button text" },
    { name: "href", label: "Link", hint: "Page path like /services or https:// link. Leave both empty to hide." },
  ],
});
const photoFields = (folder = "pages", hint) => [
  { name: "imageId", label: "Photo (upload)", type: "media", folder, hint: hint ?? "Choose from the photo library or upload a new one." },
];

export const SECTIONS = {
  /* ================================================================ HOME */
  heroCarousel: {
    label: "Hero carousel",
    description: "Full-width slides at the top of the home page, each with a photo, headline and two buttons.",
    schema: z.strictObject({
      slides: z
        .array(
          z.strictObject({
            eyebrow: t(80),
            title: req(120, "Enter the headline."),
            text: t(260),
            imageId: mediaId,
            stock: stock("brideRed"),
            primaryCta: cta,
            secondaryCta: cta,
          }),
        )
        .min(1, "Add at least one slide.")
        .max(5),
      trustPoints: z.array(z.strictObject({ icon, label: t(50) })).max(4),
      autoplay: z.boolean(),
      show3d: z.boolean(),
    }),
    defaults: {
      slides: [
        {
          eyebrow: "At-home beauty services",
          title: "Beauty at your *doorstep*",
          text: "Facials, makeup, hair, waxing and nails by skilled beauticians who come to you, with fresh products and a hygienic kit on every visit.",
          imageId: null,
          stock: "brideGoldVeil",
          primaryCta: { text: "Explore Services", href: "/services" },
          secondaryCta: { text: "Book a Service", href: "/book" },
        },
        {
          eyebrow: "Bridal & occasion looks",
          title: "Your beauty, *your comfort*",
          text: "Get ready for your big day in your own room, with your family around you and no rush through traffic.",
          imageId: null,
          stock: "brideKundan",
          primaryCta: { text: "Bridal packages", href: "/services/bridal-packages" },
          secondaryCta: { text: "Book a Service", href: "/book" },
        },
        {
          eyebrow: "Facials, skin & spa",
          title: "Professional beauty services *at home*",
          text: "Gold, Korean and hydrating facials, de-tan and body polishing, set up neatly in a corner of your home.",
          imageId: null,
          stock: "facialGlow",
          primaryCta: { text: "Explore Services", href: "/services/facial" },
          secondaryCta: { text: "Book a Service", href: "/book" },
        },
        {
          eyebrow: "Hands, feet & nails",
          title: "Experience premium *beauty care*",
          text: "Manicures, pedicures, gel and nail art with sterilised tools and single-use files, wherever you are comfortable.",
          imageId: null,
          stock: "nailsFrench",
          primaryCta: { text: "Explore Services", href: "/services" },
          secondaryCta: { text: "Book a Service", href: "/book" },
        },
      ],
      trustPoints: [
        { icon: "house", label: "Beauticians come to you" },
        { icon: "shield-check", label: "Hygienic, single-use kits" },
        { icon: "calendar-check", label: "Morning to late evening" },
      ],
      autoplay: true,
      show3d: true,
    },
    fields: [
      {
        name: "slides",
        label: "Slides",
        type: "repeater",
        itemLabel: "slide",
        max: 5,
        fields: [
          { name: "eyebrow", label: "Eyebrow" },
          { name: "title", label: "Headline (H1 on the first slide)", hint: "Wrap words in *stars* for italics." },
          { name: "text", label: "Supporting text", type: "textarea", rows: 2 },
          ...photoFields("pages", "Portrait or landscape photo, at least 1600 px wide."),
          ctaFields("primaryCta", "Main button"),
          ctaFields("secondaryCta", "Second button"),
        ],
      },
      {
        name: "trustPoints",
        label: "Trust points under the slides",
        type: "repeater",
        itemLabel: "point",
        max: 4,
        fields: [
          { name: "icon", label: "Icon", type: "select", options: ICON_OPTIONS },
          { name: "label", label: "Text" },
        ],
      },
      { name: "autoplay", label: "Move to the next slide automatically", type: "checkbox" },
      { name: "show3d", label: "Show the floating 3D petals (desktop only)", type: "checkbox" },
    ],
  },

  serviceStories: {
    label: "Service stories",
    description: "A swipeable row of round photos linking to categories, right under the hero.",
    schema: z.strictObject({
      title: t(120),
      items: z
        .array(z.strictObject({ label: req(40, "Enter a name."), href: safeHref, imageId: mediaId, stock: stock("brideSmile") }))
        .min(3)
        .max(16),
    }),
    defaults: {
      title: "What are you getting ready for?",
      items: [
        { label: "Bridal", href: "/services/bridal-packages", imageId: null, stock: "brideBangles" },
        { label: "Makeup", href: "/services/makeup", imageId: null, stock: "eyeMakeup" },
        { label: "Facials", href: "/services/facial", imageId: null, stock: "facialMaskBrush" },
        { label: "Hair styling", href: "/services/hair-styling", imageId: null, stock: "hairFlowers" },
        { label: "Nails", href: "/services/nail-art", imageId: null, stock: "nailsOmbre" },
        { label: "Waxing", href: "/services/waxing", imageId: null, stock: "smoothLegs" },
        { label: "Saree draping", href: "/services/saree-draping", imageId: null, stock: "sareeSilk" },
        { label: "Hair colour", href: "/services/hair-colouring", imageId: null, stock: "hairFoils" },
        { label: "Massage", href: "/services/body-massage", imageId: null, stock: "headMassage" },
        { label: "Lashes", href: "/services/eyelash", imageId: null, stock: "lashCloseup" },
        { label: "Pedicure", href: "/services/pedicure", imageId: null, stock: "pedicureFlowers" },
        { label: "Threading", href: "/services/threading", imageId: null, stock: "threadingSession" },
      ],
    },
    fields: [
      { name: "title", label: "Title", wide: true },
      {
        name: "items",
        label: "Stories",
        type: "repeater",
        itemLabel: "story",
        max: 16,
        fields: [{ name: "label", label: "Name" }, { name: "href", label: "Link" }, ...photoFields()],
      },
    ],
  },

  offers: {
    label: "Offers",
    description: "Large offer banners in a carousel. Write your own discounts, combos and seasonal deals here.",
    schema: z.strictObject({
      ...heading,
      items: z
        .array(
          z.strictObject({
            badge: t(40),
            title: req(120, "Enter the offer title."),
            text: t(260),
            price: t(60),
            colour: z.enum(GROUPS.map((g) => g.slug)),
            imageId: mediaId,
            stock: stock("brideFuchsia"),
            cta,
          }),
        )
        .min(1)
        .max(8),
    }),
    defaults: {
      eyebrow: "Combos and packages",
      title: "More care in *one visit*",
      intro: "Services that belong together, planned as a single booking at your home.",
      items: [
        {
          badge: "Bridal package",
          title: "The complete *bridal* plan",
          text: "Pre-bridal facial, waxing, manicure, pedicure, wedding-day makeup, hair and draping in one plan.",
          price: "From ₹24,999",
          colour: "packages",
          imageId: null,
          stock: "brideGold",
          cta: { text: "See what is included", href: "/service/complete-bridal-package" },
        },
        {
          badge: "Party combo",
          title: "Party ready, *head to toe*",
          text: "Glow facial, party makeup, hairstyle, manicure and pedicure before your function.",
          price: "From ₹3,999",
          colour: "makeup",
          imageId: null,
          stock: "glamSilver",
          cta: { text: "View party package", href: "/service/complete-party-package" },
        },
        {
          badge: "Self-care day",
          title: "A slow Sunday, *just for you*",
          text: "Facial, waxing, threading, manicure and pedicure in one relaxed visit.",
          price: "From ₹2,999",
          colour: "body",
          imageId: null,
          stock: "spaBed",
          cta: { text: "View beauty care package", href: "/service/complete-beauty-care-package" },
        },
        {
          badge: "Hair combo",
          title: "Hair spa, then a *fresh blow-dry*",
          text: "A deep conditioning spa with massage, finished with styling of your choice.",
          price: "From ₹1,499",
          colour: "hair",
          imageId: null,
          stock: "hairBalayage",
          cta: { text: "View hair combo", href: "/service/hair-spa-and-styling" },
        },
      ],
    },
    fields: [
      ...headingFields,
      {
        name: "items",
        label: "Offers",
        type: "repeater",
        itemLabel: "offer",
        max: 8,
        fields: [
          { name: "badge", label: "Badge", hint: "e.g. Festive offer, 20% off this week. Only promise what you will honour." },
          { name: "title", label: "Title", hint: "Wrap words in *stars* to highlight them." },
          { name: "text", label: "Text", type: "textarea", rows: 2 },
          { name: "price", label: "Price line", hint: "e.g. From ₹2,999. Keep it the same as the service's price." },
          { name: "colour", label: "Colour", type: "select", options: GROUPS.map((g) => ({ value: g.slug, label: g.name })) },
          ...photoFields(),
          ctaFields("cta", "Button"),
        ],
      },
    ],
  },

  groupShowcase: {
    label: "Services by group",
    description: "Six coloured tabs, each with photos and a price menu. Fills itself from the catalogue.",
    schema: z.strictObject({ ...heading, perGroup: z.number().int().min(3).max(8) }),
    defaults: { eyebrow: "The menu", title: "Find your *kind of care*", intro: "", perGroup: 5 },
    fields: [...headingFields, { name: "perGroup", label: "Services per group", type: "number" }],
  },

  bridalJourney: {
    label: "Bridal journey",
    description: "A scroll story: the photo changes as each step passes.",
    schema: z.strictObject({
      ...heading,
      steps: z
        .array(
          z.strictObject({ when: t(40), title: req(80, "Enter a title."), text: t(300), imageId: mediaId, stock: stock("brideGoldVeil") }),
        )
        .min(2)
        .max(6),
      cta,
    }),
    defaults: {
      eyebrow: "For the bride",
      title: "From first facial to *final pheras*",
      intro: "A calm plan for the weeks before your wedding, all of it at home.",
      steps: [
        { when: "6 weeks before", title: "Start with your skin", text: "A skin consultation and first facial, so we learn what suits you with time to spare.", imageId: null, stock: "faceMassage" },
        { when: "2 weeks before", title: "Polish and glow", text: "Body polishing, de-tan, hair spa and your pre-bridal facial.", imageId: null, stock: "flowersBowl" },
        { when: "2 days before", title: "The finishing touches", text: "Waxing, threading, manicure and pedicure, ready for mehndi.", imageId: null, stock: "mehndiArm" },
        { when: "Wedding day", title: "Your look, in your own room", text: "Makeup, hair, draping and jewellery setting, with your family around you.", imageId: null, stock: "brideNathClose" },
      ],
      cta: { text: "Plan my bridal package", href: "/services/bridal-packages" },
    },
    fields: [
      ...headingFields,
      {
        name: "steps",
        label: "Steps",
        type: "repeater",
        itemLabel: "step",
        max: 6,
        fields: [
          { name: "when", label: "When" },
          { name: "title", label: "Title" },
          { name: "text", label: "Text", type: "textarea", rows: 2 },
          ...photoFields(),
        ],
      },
      ctaFields("cta", "Button"),
    ],
  },

  popularServices: {
    label: "Popular services",
    description: "Image cards for the services marked “Popular” in Admin > Services.",
    schema: z.strictObject({ ...heading, limit: z.number().int().min(3).max(12), cta }),
    defaults: {
      eyebrow: "Start here",
      title: "Popular *beauty services*",
      intro: "Good first bookings, from a quick threading visit to a full bridal look.",
      limit: 8,
      cta: { text: "View All Services", href: "/services" },
    },
    fields: [
      ...headingFields,
      { name: "limit", label: "How many services", type: "number" },
      ctaFields("cta", "Button"),
    ],
  },

  categoryGrid: {
    label: "All categories",
    description: "Every published service category with photo, short text and service count, with group tabs.",
    schema: z.strictObject({ ...heading, showTabs: z.boolean(), cta }),
    defaults: {
      eyebrow: "Explore everything",
      title: "Thirty categories, *one doorstep*",
      intro: "From a quick threading visit to a complete bridal package, find the right service in a few taps.",
      showTabs: true,
      cta: { text: "Browse all services", href: "/services" },
    },
    fields: [...headingFields, { name: "showTabs", label: "Show group tabs", type: "checkbox" }, ctaFields("cta", "Button")],
  },

  whyChoose: {
    label: "Why choose Avni Glam",
    description: "Reasons to book, with icons and a photo.",
    schema: z.strictObject({
      ...heading,
      imageId: mediaId,
      stock: stock("aboutBride"),
      items: z
        .array(z.strictObject({ icon, title: req(70, "Enter a title."), text: t(260) }))
        .min(1)
        .max(8),
    }),
    defaults: {
      eyebrow: "Why choose Avni Glam",
      title: "Salon-quality care, *without leaving home*",
      intro: "We built Avni Glam around one idea: beauty services should fit into your day, not the other way round.",
      imageId: null,
      stock: "makeupGlam",
      items: [
        { icon: "house", title: "Beauty services at home", text: "No travel, no waiting room. Our beautician sets up in your home and leaves it as neat as she found it." },
        { icon: "calendar-check", title: "Convenient booking", text: "Message us on WhatsApp in under a minute. We reply to confirm the time and price." },
        { icon: "sparkles", title: "Professional beauty care", text: "Skilled beauticians, branded products from sealed packs and techniques chosen for your skin and hair." },
        { icon: "smile", title: "A comfortable experience", text: "Relax on your own sofa, in privacy, with your family or friends around you." },
        { icon: "gem", title: "Wide range of services", text: "Thirty categories, from threading and waxing to bridal makeup, nail art and body polishing." },
        { icon: "heart", title: "Personalised for you", text: "Products, colours and styles are chosen after listening to you, not from a fixed menu." },
      ],
    },
    fields: [
      ...headingFields,
      ...photoFields(),
      {
        name: "items",
        label: "Reasons",
        type: "repeater",
        itemLabel: "reason",
        max: 8,
        fields: [
          { name: "icon", label: "Icon", type: "select", options: ICON_OPTIONS },
          { name: "title", label: "Title" },
          { name: "text", label: "Text", type: "textarea", rows: 2 },
        ],
      },
    ],
  },

  howItWorks: {
    label: "How it works",
    description: "Numbered steps from choosing a service to the visit.",
    schema: z.strictObject({
      ...heading,
      steps: z
        .array(z.strictObject({ icon, title: req(60, "Enter a title."), text: t(220) }))
        .min(2)
        .max(6),
      cta,
    }),
    defaults: {
      eyebrow: "How it works",
      title: "Booking takes *four simple steps*",
      intro: "",
      steps: [
        { icon: "search", title: "Explore services", text: "Browse categories or search for the service you need." },
        { icon: "heart", title: "Select your service", text: "Read what is included, the duration and the starting price." },
        { icon: "send", title: "Message us on WhatsApp", text: "Press Book and WhatsApp opens with your service written. Add your date, time and address." },
        { icon: "phone-call", title: "Receive confirmation", text: "We call or WhatsApp you to confirm the beautician, time and final price." },
      ],
      cta: { text: "Book a Service", href: "/book" },
    },
    fields: [
      ...headingFields,
      {
        name: "steps",
        label: "Steps",
        type: "repeater",
        itemLabel: "step",
        max: 6,
        fields: [
          { name: "icon", label: "Icon", type: "select", options: ICON_OPTIONS },
          { name: "title", label: "Title" },
          { name: "text", label: "Text", type: "textarea", rows: 2 },
        ],
      },
      ctaFields("cta", "Button"),
    ],
  },

  featuredPackages: {
    label: "Featured packages",
    description: "Elegant cards for services marked “Package” in Admin > Services.",
    schema: z.strictObject({ ...heading, limit: z.number().int().min(2).max(9), cta }),
    defaults: {
      eyebrow: "Beauty packages",
      title: "Packages made for *your occasion*",
      intro: "Several services in one visit, planned around your day.",
      limit: 4,
      cta: { text: "See all packages", href: "/services?type=packages" },
    },
    fields: [...headingFields, { name: "limit", label: "How many packages", type: "number" }, ctaFields("cta", "Button")],
  },

  galleryShowcase: {
    label: "Beauty gallery",
    description: "A photo mosaic. Uses Admin > Gallery photos when there are any, otherwise these photos.",
    schema: z.strictObject({
      ...heading,
      useLibrary: z.boolean(),
      items: z
        .array(z.strictObject({ imageId: mediaId, stock: stock("makeupGlam"), caption: t(80), tag: t(30) }))
        .max(12),
    }),
    defaults: {
      eyebrow: "The Avni Glam experience",
      title: "Looks and rituals *we love*",
      intro: "Facials, makeup, hair, nails and skincare, done in the comfort of home.",
      useLibrary: true,
      items: [
        { imageId: null, stock: "brideRed", caption: "Bridal makeup", tag: "Makeup" },
        { imageId: null, stock: "facialClay", caption: "Clay mask facial", tag: "Facial" },
        { imageId: null, stock: "hairColour", caption: "Copper hair colour", tag: "Hair" },
        { imageId: null, stock: "nailsDark", caption: "Dark nail art", tag: "Nails" },
        { imageId: null, stock: "mehndiHand", caption: "Bridal mehndi look", tag: "Bridal" },
        { imageId: null, stock: "skincareProducts", caption: "Skincare", tag: "Skincare" },
        { imageId: null, stock: "lehengaMarigold", caption: "Lehenga draping", tag: "Draping" },
        { imageId: null, stock: "lashArtist", caption: "Lash care", tag: "Lashes" },
      ],
    },
    fields: [
      ...headingFields,
      { name: "useLibrary", label: "Use photos from Admin > Gallery when available", type: "checkbox" },
      {
        name: "items",
        label: "Photos",
        type: "repeater",
        itemLabel: "photo",
        max: 12,
        fields: [...photoFields("gallery"), { name: "caption", label: "Caption" }, { name: "tag", label: "Tag" }],
      },
    ],
  },

  testimonials: {
    label: "Client testimonials",
    description: "Reviews from Admin > Testimonials. Only add real reviews with the client's permission.",
    schema: z.strictObject({ ...heading }),
    defaults: {
      eyebrow: "Kind words",
      title: "What our *clients say*",
      intro: "",
    },
    fields: headingFields,
  },

  faq: {
    label: "Questions and answers",
    description: "An accordion of common questions.",
    schema: z.strictObject({
      ...heading,
      items: z.array(z.strictObject({ q: req(200, "Enter the question."), a: req(1200, "Enter the answer.") })).max(12),
    }),
    defaults: {
      eyebrow: "Good to know",
      title: "Questions, *answered*",
      intro: "",
      items: [
        { q: "Which areas do you visit?", a: "We visit Jagat Puri, Krishna Nagar and nearby areas of Delhi. Share your locality when you book and we will confirm availability." },
        { q: "Is the booking confirmed when I send the message?", a: "Not yet. Your message reaches our team, and we call or reply on WhatsApp to confirm the beautician, time and final price." },
        { q: "What do I need to arrange at home?", a: "A chair or bed near a power point, some light and a little space. We bring the products, towels, sheets and tools." },
        { q: "How do you keep things hygienic?", a: "Disposable items are used once and thrown away. Metal tools are cleaned and sterilised, and products come from sealed packs." },
        { q: "Are the prices final?", a: "Prices on the website are starting prices. The final price depends on things like hair length or the products you choose, and we tell you before the visit." },
      ],
    },
    fields: [
      ...headingFields,
      {
        name: "items",
        label: "Questions",
        type: "repeater",
        itemLabel: "question",
        max: 12,
        fields: [
          { name: "q", label: "Question" },
          { name: "a", label: "Answer", type: "textarea", rows: 3 },
        ],
      },
    ],
  },

  ctaBand: {
    label: "Call to action",
    description: "A large photo band with a headline and buttons.",
    schema: z.strictObject({
      eyebrow: t(80),
      title: req(140, "Enter a title."),
      text: t(300),
      imageId: mediaId,
      stock: stock("brideLehenga"),
      cta,
      showWhatsApp: z.boolean(),
    }),
    defaults: {
      eyebrow: "Book your visit",
      title: "Your beauty, delivered to *your doorstep*.",
      text: "Pick a service, choose a time and relax. We will take care of the rest.",
      imageId: null,
      stock: "brideGoldRed",
      cta: { text: "Explore All Services", href: "/services" },
      showWhatsApp: true,
    },
    fields: [
      { name: "eyebrow", label: "Eyebrow" },
      { name: "title", label: "Title", type: "textarea", rows: 2, required: true },
      { name: "text", label: "Text", wide: true },
      ...photoFields(),
      ctaFields("cta", "Button"),
      { name: "showWhatsApp", label: "Show the WhatsApp button", type: "checkbox" },
    ],
  },

  /* ================================================================ ABOUT AND OTHER PAGES */
  pageHero: {
    label: "Page header",
    description: "Title, intro and a photo at the top of a page.",
    schema: z.strictObject({ ...heading, imageId: mediaId, stock: stock("aboutBride"), cta }),
    defaults: {
      eyebrow: "About Avni Glam",
      title: "Beauty that *comes home* to you",
      intro: "",
      imageId: null,
      stock: "aboutBride",
      cta: { text: "", href: "" },
    },
    fields: [...headingFields, ...photoFields(), ctaFields("cta", "Button")],
  },

  storySplit: {
    label: "Text with photo",
    description: "A story block: heading and paragraphs beside a photo.",
    schema: z.strictObject({
      eyebrow: t(80),
      title: req(160, "Enter a title."),
      text: t(3000),
      imageId: mediaId,
      stock: stock("facialCream"),
      reverse: z.boolean(),
      cta,
    }),
    defaults: {
      eyebrow: "Our story",
      title: "How the idea *began*",
      text: "",
      imageId: null,
      stock: "facialCream",
      reverse: false,
      cta: { text: "", href: "" },
    },
    fields: [
      { name: "eyebrow", label: "Eyebrow" },
      { name: "title", label: "Title", wide: true, required: true },
      { name: "text", label: "Text", type: "textarea", rows: 8, hint: "Leave a blank line between paragraphs." },
      ...photoFields(),
      { name: "reverse", label: "Photo on the left", type: "checkbox" },
      ctaFields("cta", "Button"),
    ],
  },

  missionVision: {
    label: "Mission and vision",
    description: "Two statements side by side.",
    schema: z.strictObject({
      eyebrow: t(80),
      mission: req(500, "Enter the mission."),
      vision: req(500, "Enter the vision."),
    }),
    defaults: {
      eyebrow: "What drives us",
      mission:
        "To make professional beauty services convenient and accessible, so that anyone can enjoy good care at home without giving up quality, hygiene or comfort.",
      vision:
        "To become a trusted at-home beauty brand that families call for every occasion, from a monthly facial to the wedding day.",
    },
    fields: [
      { name: "eyebrow", label: "Eyebrow" },
      { name: "mission", label: "Our mission", type: "textarea", rows: 3 },
      { name: "vision", label: "Our vision", type: "textarea", rows: 3 },
    ],
  },

  valuesGrid: {
    label: "Values",
    description: "Cards with an icon, title and text.",
    schema: z.strictObject({
      ...heading,
      items: z
        .array(z.strictObject({ icon, title: req(60, "Enter a title."), text: t(260) }))
        .min(1)
        .max(8),
    }),
    defaults: {
      eyebrow: "Our values",
      title: "What we *stand for*",
      intro: "",
      items: [
        { icon: "smile", title: "Comfort", text: "Your home, your pace. We work around your routine and your space." },
        { icon: "calendar-check", title: "Convenience", text: "Simple booking, clear timings and no surprises on the day." },
        { icon: "heart", title: "Care", text: "Gentle hands, clean tools and products chosen for your skin and hair." },
        { icon: "star", title: "Customer satisfaction", text: "We listen first and ask for your feedback after every visit." },
      ],
    },
    fields: [
      ...headingFields,
      {
        name: "items",
        label: "Cards",
        type: "repeater",
        itemLabel: "card",
        max: 8,
        fields: [
          { name: "icon", label: "Icon", type: "select", options: ICON_OPTIONS },
          { name: "title", label: "Title" },
          { name: "text", label: "Text", type: "textarea", rows: 2 },
        ],
      },
    ],
  },

  philosophy: {
    label: "Statement with points",
    description: "A large statement and a short list of promises.",
    schema: z.strictObject({
      eyebrow: t(80),
      statement: req(400, "Enter the statement."),
      points: z.array(z.strictObject({ title: req(60, "Enter a title."), text: t(240) })).max(6),
      imageId: mediaId,
      stock: stock("spaLotion"),
    }),
    defaults: {
      eyebrow: "Our service philosophy",
      statement: "Every visit should feel like a calm hour set aside just for you.",
      points: [
        { title: "Listen first", text: "We ask about your skin, hair, outfit and plans before we start." },
        { title: "Clean, every time", text: "Fresh disposables, sterilised tools and sealed products on every visit." },
        { title: "Honest advice", text: "If a service will not suit you, we will say so and suggest a better one." },
        { title: "Leave it neat", text: "We cover the floor, clean up after the service and take our waste with us." },
      ],
      imageId: null,
      stock: "spaLotion",
    },
    fields: [
      { name: "eyebrow", label: "Eyebrow" },
      { name: "statement", label: "Statement", type: "textarea", rows: 3 },
      {
        name: "points",
        label: "Points",
        type: "repeater",
        itemLabel: "point",
        max: 6,
        fields: [
          { name: "title", label: "Title" },
          { name: "text", label: "Text", type: "textarea", rows: 2 },
        ],
      },
      ...photoFields(),
    ],
  },

  richText: {
    label: "Rich text",
    description: "Formatted text for policies and long pages.",
    schema: z.strictObject({
      eyebrow: t(80),
      title: t(160),
      html: z.string().max(60_000),
      imageId: mediaId,
      imagePlace: z.enum(["top", "left", "right"]).default("right"),
    }),
    defaults: { eyebrow: "", title: "", html: "", imageId: null, imagePlace: "right" },
    fields: [
      { name: "eyebrow", label: "Eyebrow" },
      { name: "title", label: "Title", wide: true },
      { name: "html", label: "Text", type: "richtext" },
      { name: "imageId", label: "Photo (optional)", type: "media", folder: "pages", hint: "Shown beside or above the text." },
      {
        name: "imagePlace",
        label: "Photo place",
        type: "select",
        options: [
          { value: "right", label: "Right of the text" },
          { value: "left", label: "Left of the text" },
          { value: "top", label: "Above the text" },
        ],
      },
    ],
  },

  /* ================================================================ BUILDING BLOCKS (phase 10) */
  featureGrid: {
    label: "Photo and text grid",
    description: "Cards with a photo, a title, a short text and an optional link, in two to four columns.",
    schema: z.strictObject({
      ...heading,
      columns: z.number().int().min(2).max(4),
      items: z.array(z.strictObject({ imageId: mediaId, title: req(80, "Enter a title."), text: t(300), href: safeHref })).max(12),
    }),
    defaults: {
      eyebrow: "At your home",
      title: "Care for *every occasion*",
      intro: "",
      columns: 3,
      items: [
        { imageId: null, title: "Bridal looks", text: "Makeup, hair and draping on the day, in your own room.", href: "/services/bridal-packages" },
        { imageId: null, title: "Facials and skin", text: "Gold, Korean and hydrating facials with sealed products.", href: "/services/facial" },
        { imageId: null, title: "Hands and feet", text: "Manicures, pedicures and nail art with sterilised tools.", href: "/services/manicure" },
      ],
    },
    fields: [
      ...headingFields,
      { name: "columns", label: "Columns on desktop (2 to 4)", type: "number" },
      {
        name: "items",
        label: "Cards",
        type: "repeater",
        itemLabel: "card",
        max: 12,
        fields: [
          { name: "imageId", label: "Photo", type: "media", folder: "pages" },
          { name: "title", label: "Title" },
          { name: "text", label: "Text", type: "textarea", rows: 2 },
          { name: "href", label: "Link (optional)" },
        ],
      },
    ],
  },

  video: {
    label: "Video",
    description: "A YouTube or Vimeo video. It loads only when the visitor presses play.",
    schema: z.strictObject({
      ...heading,
      url: z
        .string()
        .trim()
        .max(200)
        .refine((v) => v === "" || /^https:\/\/(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/|vimeo\.com\/)[\w-]+/.test(v), "Paste a YouTube or Vimeo link."),
      imageId: mediaId,
    }),
    defaults: { eyebrow: "", title: "", intro: "", url: "", imageId: null },
    fields: [...headingFields, { name: "url", label: "Video link", hint: "e.g. https://www.youtube.com/watch?v=..." }, { name: "imageId", label: "Cover photo (optional)", type: "media", folder: "pages" }],
  },

  team: {
    label: "Team",
    description: "Photos and names of your beauticians. Add real people only, with their permission.",
    schema: z.strictObject({
      ...heading,
      items: z.array(z.strictObject({ imageId: mediaId, name: req(60, "Enter a name."), role: t(60), text: t(240) })).max(12),
    }),
    defaults: { eyebrow: "Our team", title: "The people who *come to you*", intro: "", items: [] },
    fields: [
      ...headingFields,
      {
        name: "items",
        label: "People",
        type: "repeater",
        itemLabel: "person",
        max: 12,
        fields: [
          { name: "imageId", label: "Photo", type: "media", folder: "pages" },
          { name: "name", label: "Name" },
          { name: "role", label: "Role, e.g. Bridal makeup artist" },
          { name: "text", label: "Short note", type: "textarea", rows: 2 },
        ],
      },
    ],
  },

  priceList: {
    label: "Price list",
    description: "A simple menu of services and starting prices, in groups.",
    schema: z.strictObject({
      ...heading,
      groups: z
        .array(z.strictObject({ title: req(60, "Enter a group name."), items: z.array(z.strictObject({ name: req(80, "Enter a name."), price: t(30), note: t(120) })).max(30) }))
        .max(8),
      note: t(300),
    }),
    defaults: {
      eyebrow: "Price list",
      title: "Starting *prices*",
      intro: "",
      groups: [
        {
          title: "Facials",
          items: [
            { name: "Basic Facial", price: "₹599", note: "" },
            { name: "Gold Facial", price: "₹1,199", note: "" },
            { name: "Korean Facial", price: "₹1,999", note: "" },
          ],
        },
        {
          title: "Makeup",
          items: [
            { name: "Party Makeup", price: "₹1,999", note: "" },
            { name: "Bridal Makeup", price: "₹9,999", note: "" },
          ],
        },
      ],
      note: "Starting prices. The final price is confirmed before your visit.",
    },
    fields: [
      ...headingFields,
      {
        name: "groups",
        label: "Groups",
        type: "repeater",
        itemLabel: "group",
        max: 8,
        fields: [
          { name: "title", label: "Group name" },
          {
            name: "items",
            label: "Services",
            type: "repeater",
            itemLabel: "service",
            max: 30,
            fields: [
              { name: "name", label: "Service" },
              { name: "price", label: "Price, e.g. ₹599" },
              { name: "note", label: "Note (optional)" },
            ],
          },
        ],
      },
      { name: "note", label: "Note under the list", wide: true },
    ],
  },

  banner: {
    label: "Banner strip",
    description: "A short coloured strip with one line of text and a button, e.g. a seasonal offer.",
    schema: z.strictObject({ text: req(160, "Enter the text."), cta }),
    defaults: { text: "Book your bridal trial early for the wedding season.", cta: { text: "Book on WhatsApp", href: "/book" } },
    fields: [{ name: "text", label: "Text", wide: true }, ctaFields("cta", "Button")],
  },

  spacer: {
    label: "Spacer",
    description: "Empty space between two sections.",
    schema: z.strictObject({ size: z.enum(["small", "medium", "large"]) }),
    defaults: { size: "medium" },
    fields: [{ name: "size", label: "Height", type: "select", options: [{ value: "small", label: "Small" }, { value: "medium", label: "Medium" }, { value: "large", label: "Large" }] }],
  },

  divider: {
    label: "Divider",
    description: "A thin line or a lotus ornament between two sections.",
    schema: z.strictObject({ kind: z.enum(["line", "lotus", "dots"]) }),
    defaults: { kind: "lotus" },
    fields: [{ name: "kind", label: "Look", type: "select", options: [{ value: "line", label: "Gold line" }, { value: "lotus", label: "Lotus ornament" }, { value: "dots", label: "Three dots" }] }],
  },

  quote: {
    label: "Quote",
    description: "One large sentence with who said it.",
    schema: z.strictObject({ text: req(300, "Enter the quote."), author: t(80) }),
    defaults: { text: "Where elegance meets beauty.", author: "Avni Glam" },
    fields: [{ name: "text", label: "Quote", type: "textarea", rows: 3 }, { name: "author", label: "Who said it" }],
  },

  mapBlock: {
    label: "Map",
    description: "Your address from Business details with a map that loads when the visitor asks.",
    schema: z.strictObject({ ...heading }),
    defaults: { eyebrow: "Find us", title: "Where we *are*", intro: "" },
    fields: [...headingFields],
  },

  contactStrip: {
    label: "Contact strip",
    description: "Call, WhatsApp and email buttons from Business details.",
    schema: z.strictObject({ ...heading, showPhone: z.boolean(), showWhatsApp: z.boolean(), showEmail: z.boolean() }),
    defaults: { eyebrow: "", title: "Book your visit *today*", intro: "Call or message us; we reply quickly.", showPhone: true, showWhatsApp: true, showEmail: true },
    fields: [
      ...headingFields,
      { name: "showPhone", label: "Call button", type: "checkbox" },
      { name: "showWhatsApp", label: "WhatsApp button", type: "checkbox" },
      { name: "showEmail", label: "Email button", type: "checkbox" },
    ],
  },

  /* ================================================================ TEMPLATE BLOCKS (phase 11) */
  // `templates`: the page templates a block may be placed on (lib/pages-shared.js TEMPLATES). Their wording
  // lives in Site texts so it stays in one place; these settings choose what shows.

  sharedCta: {
    label: "Booking band (same as Home)",
    description: "The booking band from the home page. Edit it once on Home and it changes everywhere.",
    schema: z.strictObject({}),
    defaults: {},
    fields: [],
  },

  templateBanner: {
    label: "Page banner",
    templates: ["categories", "contact", "faq"],
    description: "Title, intro and photo at the top. Empty texts use Site texts.",
    schema: z.strictObject({ eyebrow: t(120), title: t(160), intro: t(400), imageId: mediaId, showButtons: z.boolean().default(true) }),
    defaults: { eyebrow: "", title: "", intro: "", imageId: null, showButtons: true },
    fields: [
      { name: "eyebrow", label: "Small line above the title", hint: "Empty = the text in Site texts. You can use {brand}, {categories} and {services}." },
      { name: "title", label: "Title", wide: true, hint: "Empty = the text in Site texts. Wrap words in *stars* for the script style." },
      { name: "intro", label: "Intro", type: "textarea", rows: 3, hint: "Empty = the text in Site texts." },
      { name: "imageId", label: "Photo (optional)", type: "media", folder: "pages", hint: "Empty = the photo chosen in Settings > Site photos." },
      { name: "showButtons", label: "WhatsApp and call buttons (contact page)", type: "checkbox" },
    ],
  },

  servicesBrowser: {
    label: "Services browser",
    templates: ["services"],
    description: "Category list, search, tabs and service cards. Labels are in Site texts > Services.",
    schema: z.strictObject({ showTabs: z.boolean().default(true), showSearch: z.boolean().default(true) }),
    defaults: { showTabs: true, showSearch: true },
    fields: [
      { name: "showSearch", label: "Search box", type: "checkbox" },
      { name: "showTabs", label: "All / Popular / Packages tabs", type: "checkbox" },
    ],
  },

  categoryGroups: {
    label: "Categories by group",
    templates: ["categories"],
    description: "Every category in its group, with a bar to jump between groups.",
    schema: z.strictObject({ showJumpBar: z.boolean().default(true), showGroupText: z.boolean().default(true), showCount: z.boolean().default(true) }),
    defaults: { showJumpBar: true, showGroupText: true, showCount: true },
    fields: [
      { name: "showJumpBar", label: "Jump bar under the banner", type: "checkbox" },
      { name: "showGroupText", label: "Group description", type: "checkbox" },
      { name: "showCount", label: "Number of services per group", type: "checkbox" },
    ],
  },

  contactDetails: {
    label: "Contact details and form",
    templates: ["contact"],
    description: "Phone, WhatsApp, email, hours, address, map and the WhatsApp form.",
    schema: z.strictObject({
      tiles: z.array(z.enum(CONTACT_TILES)).max(CONTACT_TILES.length).default([...CONTACT_TILES]),
      showMap: z.boolean().default(true),
      showForm: z.boolean().default(true),
      formFields: z
        .array(z.strictObject({ key: z.enum(FORM_FIELD_KEYS), show: z.boolean(), required: z.boolean() }))
        .max(FORM_FIELD_KEYS.length)
        .default(FORM_FIELDS_DEFAULT)
        .refine((list) => new Set(list.map((f) => f.key)).size === list.length, "Each field can appear once.")
        .refine((list) => list.some((f) => f.key === "name" && f.show), "The name field must stay on the form."),
      waClosing: t(160).default(""),
    }),
    defaults: { tiles: [...CONTACT_TILES], showMap: true, showForm: true, formFields: FORM_FIELDS_DEFAULT, waClosing: "" },
    fields: [
      { name: "tiles", label: "Contact tiles", type: "checklist", options: CONTACT_TILES.map((k) => ({ value: k, label: CONTACT_TILE_LABELS[k] })) },
      { name: "showMap", label: "Map", type: "checkbox" },
      { name: "showForm", label: "WhatsApp form", type: "checkbox" },
      {
        name: "formFields",
        label: "Form fields (order with the arrows)",
        type: "repeater",
        itemLabel: "field",
        max: FORM_FIELD_KEYS.length,
        hint: "Labels and placeholders are in Site texts > Contact.",
        fields: [
          { name: "key", label: "Field", type: "select", options: FORM_FIELD_KEYS.map((k) => ({ value: k, label: FORM_FIELD_LABELS[k] })) },
          { name: "show", label: "Show", type: "checkbox" },
          { name: "required", label: "Must be filled", type: "checkbox" },
        ],
      },
      { name: "waClosing", label: "Last line of the WhatsApp message (optional)", hint: "e.g. Please share your available times. The first line is in Site texts > Contact." },
    ],
  },

  faqList: {
    label: "FAQ list",
    templates: ["faq"],
    description: "Questions from Website > FAQ, grouped by topic.",
    schema: z.strictObject({ showTopics: z.boolean().default(true) }),
    defaults: { showTopics: true },
    fields: [{ name: "showTopics", label: "Topic list beside the questions", type: "checkbox" }],
  },

  notFoundBody: {
    label: "Page not found message",
    templates: ["not-found"],
    description: "The message, search and links shown when an address does not exist. Texts are in Site texts.",
    schema: z.strictObject({ showSearch: z.boolean().default(true), showGroups: z.boolean().default(true) }),
    defaults: { showSearch: true, showGroups: true },
    fields: [
      { name: "showSearch", label: "Search box", type: "checkbox" },
      { name: "showGroups", label: "Links to the service groups", type: "checkbox" },
    ],
  },

  /* Category template (one layout for every /services/<category> page; each category can hide blocks or add its own). */
  categoryBanner: {
    label: "Category banner",
    templates: ["category"],
    description: "Category name, intro, photos, booking buttons and the starting price.",
    schema: z.strictObject({ showBook: z.boolean().default(true), showWhatsApp: z.boolean().default(true), showCount: z.boolean().default(true), showFrom: z.boolean().default(true) }),
    defaults: { showBook: true, showWhatsApp: true, showCount: true, showFrom: true },
    fields: [
      { name: "showBook", label: "Book button", type: "checkbox" },
      { name: "showWhatsApp", label: "Ask on WhatsApp button", type: "checkbox" },
      { name: "showCount", label: "Number of services", type: "checkbox" },
      { name: "showFrom", label: "\"Starting from\" price badge", type: "checkbox", hint: "Each category can also turn it off on its own page." },
    ],
  },
  categoryServices: {
    label: "Category services",
    templates: ["category"],
    description: "Every service in the category, with search and tabs.",
    schema: z.strictObject({ showTabs: z.boolean().default(true), showSearch: z.boolean().default(true) }),
    defaults: { showTabs: true, showSearch: true },
    fields: [
      { name: "showSearch", label: "Search box", type: "checkbox" },
      { name: "showTabs", label: "All / Popular / Packages tabs", type: "checkbox" },
    ],
  },
  categoryGuide: {
    label: "Category extra text",
    templates: ["category"],
    description: "The category's \"Extra text\" (Admin > Categories). Shows only where it is filled.",
    schema: z.strictObject({}),
    defaults: {},
    fields: [],
  },
  categoryFaq: {
    label: "Category questions",
    templates: ["category"],
    description: "The category's questions (Admin > Categories). Titles are in Site texts.",
    schema: z.strictObject({}),
    defaults: {},
    fields: [],
  },
  categoryRelated: {
    label: "Related categories",
    templates: ["category"],
    description: "Other categories, same group first.",
    schema: z.strictObject({ limit: z.coerce.number().int().min(2).max(12).default(6) }),
    defaults: { limit: 6 },
    fields: [{ name: "limit", label: "How many (2 to 12)", type: "number" }],
  },

  /* Service template (one layout for every /service/<slug> page; each service can hide blocks or add its own). */
  serviceHero: {
    label: "Service top",
    templates: ["service"],
    description: "Photos, name, price card, booking buttons and the three promises.",
    schema: z.strictObject({
      showThumbs: z.boolean().default(true),
      showBadges: z.boolean().default(true),
      showDuration: z.boolean().default(true),
      showWhatsApp: z.boolean().default(true),
      showPromises: z.boolean().default(true),
    }),
    defaults: { showThumbs: true, showBadges: true, showDuration: true, showWhatsApp: true, showPromises: true },
    fields: [
      { name: "showThumbs", label: "Small gallery photos under the main photo", type: "checkbox" },
      { name: "showBadges", label: "Popular / Package / custom badge on the photo", type: "checkbox" },
      { name: "showDuration", label: "Duration in the price card", type: "checkbox" },
      { name: "showWhatsApp", label: "Enquire on WhatsApp button", type: "checkbox" },
      { name: "showPromises", label: "Three promises under the buttons (texts in Site texts)", type: "checkbox" },
    ],
  },
  serviceDetails: {
    label: "Service details",
    templates: ["service"],
    description: "About, benefits, steps, suitable for, before and after, questions and the booking card.",
    schema: z.strictObject({
      showAbout: z.boolean().default(true),
      showBenefits: z.boolean().default(true),
      showIncluded: z.boolean().default(true),
      showPackage: z.boolean().default(true),
      showSuitable: z.boolean().default(true),
      showCare: z.boolean().default(true),
      showFaq: z.boolean().default(true),
      showBookingCard: z.boolean().default(true),
      showMobileBar: z.boolean().default(true),
    }),
    defaults: { showAbout: true, showBenefits: true, showIncluded: true, showPackage: true, showSuitable: true, showCare: true, showFaq: true, showBookingCard: true, showMobileBar: true },
    fields: [
      { name: "showAbout", label: "About the service", type: "checkbox" },
      { name: "showBenefits", label: "Benefits", type: "checkbox" },
      { name: "showIncluded", label: "What is included (steps)", type: "checkbox" },
      { name: "showPackage", label: "Services in a package", type: "checkbox" },
      { name: "showSuitable", label: "Suitable for", type: "checkbox" },
      { name: "showCare", label: "Before and after", type: "checkbox" },
      { name: "showFaq", label: "Questions", type: "checkbox" },
      { name: "showBookingCard", label: "Booking card beside the text", type: "checkbox" },
      { name: "showMobileBar", label: "Price and Book bar at the bottom on phones", type: "checkbox" },
    ],
  },
  serviceRelated: {
    label: "Related services",
    templates: ["service"],
    description: "Other services, same category first, or the ones chosen on the service.",
    schema: z.strictObject({ limit: z.coerce.number().int().min(2).max(12).default(8) }),
    defaults: { limit: 8 },
    fields: [{ name: "limit", label: "How many (2 to 12)", type: "number" }],
  },
};

export const SECTION_TYPES = Object.keys(SECTIONS);

/** Top-level rich text fields of a section type (cleaned with the allow-list before they are stored). */
export const richTextFields = (type) => (SECTIONS[type]?.fields ?? []).filter((f) => f.type === "richtext").map((f) => f.name);

/** Page templates a section type is limited to, or null when it can go on any page. */
export const templatesOf = (type) => SECTIONS[type]?.templates ?? null;

/** Order and set used for a brand-new home page. */
export const HOME_LAYOUT = [
  "heroCarousel",
  "serviceStories",
  "popularServices",
  "offers",
  "groupShowcase",
  "bridalJourney",
  "categoryGrid",
  "whyChoose",
  "featuredPackages",
  "galleryShowcase",
  "howItWorks",
  "testimonials",
  "faq",
  "ctaBand",
];

/* ---------------------------------------------------------------- phase 9: home page extras */
const optHex = z.string().trim().regex(/^$|^#[0-9a-fA-F]{6}$/, "Use a colour like #8C1846, or leave empty.").default("");
const slugList = (max) => z.array(z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)).max(max).default([]);
const chooser = (what) => ({
  pick: z.enum(["auto", "chosen"]).default("auto"),
  services: slugList(12),
});
const chooserFields = (what, onlyPackages = false) => [
  { name: "pick", label: `Which ${what}`, type: "select", options: [{ value: "auto", label: `The ones marked "${what === "packages" ? "Package" : "Popular"}" in Services` }, { value: "chosen", label: "The ones I choose below" }] },
  { name: "services", label: `Chosen ${what}`, type: "services", onlyPackages, hint: "Used when \"The ones I choose\" is selected. Drag order with the arrows." },
];
const EXTRAS = {
  heroCarousel: {
    schema: { showBadge: z.boolean().default(true), badgeText: t(60).default("Beauty at home · Bridal · Skin · Hair · "), badgeCenter: t(16).default("Avni"), showInset: z.boolean().default(true) },
    fields: [
      { name: "showBadge", label: "Round badge on the photo", type: "checkbox" },
      { name: "badgeText", label: "Badge: text around the circle" },
      { name: "badgeCenter", label: "Badge: word in the middle" },
      { name: "showInset", label: "Small round photo of the next slide", type: "checkbox" },
    ],
  },
  serviceStories: {
    schema: { circleSize: z.enum(["small", "medium", "large"]).default("medium"), ringColor: optHex },
    fields: [
      { name: "circleSize", label: "Circle size", type: "select", options: [{ value: "small", label: "Small" }, { value: "medium", label: "Medium" }, { value: "large", label: "Large" }] },
      { name: "ringColor", label: "Ring colour", type: "color", hint: "Empty: the gold and rani gradient." },
    ],
  },
  popularServices: { schema: chooser("services"), fields: chooserFields("services") },
  featuredPackages: { schema: chooser("packages"), fields: chooserFields("packages", true) },
  whyChoose: {
    schema: { showBadge: z.boolean().default(true), badgeNumber: t(12).default("30"), badgeText: t(60).default("beauty categories, all at home") },
    fields: [
      { name: "showBadge", label: "Number badge on the photo", type: "checkbox" },
      { name: "badgeNumber", label: "Badge number" },
      { name: "badgeText", label: "Badge text" },
    ],
  },
  galleryShowcase: {
    schema: { showMarquee: z.boolean().default(true), marquee: z.array(t(30)).max(12).default([]) },
    fields: [
      { name: "showMarquee", label: "Moving line of words under the photos", type: "checkbox" },
      { name: "marquee", label: "Words in the moving line", type: "tags", hint: "Empty: the photo tags are used." },
    ],
  },
  missionVision: {
    schema: { missionTitle: t(60).default("Our mission"), visionTitle: t(60).default("Our vision") },
    fields: [
      { name: "missionTitle", label: "First card title" },
      { name: "visionTitle", label: "Second card title" },
    ],
  },
  testimonials: { schema: { limit: z.number().int().min(1).max(12).default(6) }, fields: [{ name: "limit", label: "How many reviews", type: "number" }] },
  faq: {
    schema: { buttonText: t(40).default("Still have a question?"), buttonHref: safeHref.default("/contact") },
    fields: [
      { name: "buttonText", label: "Button text", hint: "Empty hides the button." },
      { name: "buttonHref", label: "Button link" },
    ],
  },
};
for (const [type, x] of Object.entries(EXTRAS)) {
  const def = SECTIONS[type];
  def.schema = def.schema.extend(x.schema);
  def.defaults = { ...def.defaults, ...Object.fromEntries(Object.entries(x.schema).map(([k, s]) => [k, s.parse(undefined)])) };
  def.fields = [...def.fields, ...x.fields];
}

// Phase 4: every section may carry its own style (background, colours, spacing, width, text sizes).
// Phase 5: and a style per element (_el), keyed by the field path in the section form.
for (const def of Object.values(SECTIONS)) def.schema = def.schema.extend({ _style: sectionStyleSchema.optional(), _el: elementStylesSchema.optional() });

/** Validate one section's data; unknown types are refused. */
export function parseSection(type, data) {
  if (!Object.hasOwn(SECTIONS, type))
    return { success: false, error: { issues: [{ path: ["type"], message: "Unknown section type." }] } };
  return SECTIONS[type].schema.safeParse(data);
}

/** Stored data merged over defaults, validated; broken data falls back to the defaults. */
export function normaliseSection(type, data) {
  const def = SECTIONS[type]?.defaults;
  if (!def) return null;
  const r = SECTIONS[type].schema.safeParse(data && typeof data === "object" ? { ...def, ...data } : def);
  return r.success ? r.data : def;
}
