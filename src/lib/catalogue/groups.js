/**
 * The six service groups the 30 categories sit in. Pure data shared by menus, filters, the home page,
 * the admin and the seed. Keys match the Prisma enum ServiceGroup.
 */
export const GROUPS = [
  {
    key: "FACE_SKIN",
    slug: "face-skin",
    tint: "#A8472A", // text and buttons on white / white text on it (AA)
    soft: "#FDEADF", // panel background
    name: "Face & Skin",
    icon: "sparkles",
    text: "Facials, clean-ups, threading, brows, lashes, bleach and de-tan for calm, even skin.",
  },
  {
    key: "MAKEUP",
    slug: "makeup",
    tint: "#A01A58", // text and buttons on white / white text on it (AA)
    soft: "#FCE3EE", // panel background
    name: "Makeup & Draping",
    icon: "brush",
    text: "Party, engagement, HD and airbrush makeup, saree draping and looks for every occasion.",
  },
  {
    key: "HAIR",
    slug: "hair",
    tint: "#7F4E1D", // text and buttons on white / white text on it (AA)
    soft: "#F8EAD6", // panel background
    name: "Hair",
    icon: "scissors",
    text: "Styling, cuts, colour, hair spa and scalp care, done in the comfort of your home.",
  },
  {
    key: "BODY",
    slug: "body",
    tint: "#3F6548", // text and buttons on white / white text on it (AA)
    soft: "#E6F0E2", // panel background
    name: "Waxing & Body",
    icon: "flower",
    text: "Waxing, body polishing, massage and back care with fresh, single-use supplies.",
  },
  {
    key: "NAILS",
    slug: "nails",
    tint: "#6B4396", // text and buttons on white / white text on it (AA)
    soft: "#F0E7FA", // panel background
    name: "Hands, Feet & Nails",
    icon: "hand",
    text: "Manicures, pedicures, gel and acrylic nails, nail art and hand and foot spas.",
  },
  {
    key: "PACKAGES",
    slug: "packages",
    tint: "#8C1238", // text and buttons on white / white text on it (AA)
    soft: "#FBE2DC", // panel background
    name: "Bridal & Packages",
    icon: "crown",
    text: "Bridal, pre-bridal, party and head-to-toe packages that bring several services together.",
  },
];

export const GROUP_KEYS = GROUPS.map((g) => g.key);
export const groupByKey = (key) => GROUPS.find((g) => g.key === key);
export const groupBySlug = (slug) => GROUPS.find((g) => g.slug === slug);

/**
 * CSS variables for a group's own colours: --g (strong) and --g-soft (panel). They point at site-wide
 * variables (--grp-<slug>, printed by the root layout when the owner changes a group colour in Admin >
 * Categories > Groups), falling back to the colours above, so changing a colour needs no prop changes.
 */
export function groupStyle(key) {
  const g = groupByKey(key);
  return g ? { "--g": `var(--grp-${g.slug}, ${g.tint})`, "--g-soft": `var(--grp-${g.slug}-soft, ${g.soft})` } : undefined;
}

const HEX = /^#[0-9a-fA-F]{6}$/;

/** The groups with the owner's changes (setting "groups"), in the owner's order. Pure. */
export function mergeGroups(over) {
  return GROUPS.map((g, i) => {
    const o = (over && over[g.key]) || {};
    return {
      ...g,
      name: o.name || g.name,
      text: o.text || g.text,
      icon: o.icon || g.icon,
      tint: HEX.test(o.tint ?? "") ? o.tint : g.tint,
      soft: HEX.test(o.soft ?? "") ? o.soft : g.soft,
      order: Number.isInteger(o.order) ? o.order : i,
    };
  }).sort((a, b) => a.order - b.order);
}

/** :root variables for group colours the owner changed (only validated hex values are printed). */
export function groupColorsCss(over) {
  const rules = GROUPS.flatMap((g) => {
    const o = (over && over[g.key]) || {};
    return [HEX.test(o.tint ?? "") ? `--grp-${g.slug}:${o.tint};` : "", HEX.test(o.soft ?? "") ? `--grp-${g.slug}-soft:${o.soft};` : ""];
  }).join("");
  return rules ? `:root{${rules}}` : "";
}
