/**
 * Theme presets and token model.
 * A theme is stored in the DB (Theme.tokens) with this exact shape; the server prints the active
 * theme as CSS variables on <html>. Pure data — safe to import on client and server.
 *
 * Colour roles (Design.md §2): only primary + accent + surface carry brand colour, the rest are neutrals.
 */

/** Ordered list of colour tokens with human labels (used by the admin theme editor). */
export const COLOR_TOKENS = [
  { key: "primary", label: "Primary", hint: "Buttons, headings, footer background" },
  { key: "primaryInk", label: "Text on primary", hint: "Text and icons placed on the primary colour" },
  {
    key: "accent",
    label: "Accent",
    hint: "Thin lines, active underline, focus ring. Keep under 5% of a screen",
  },
  {
    key: "accentText",
    label: "Accent text",
    hint: "Accent used as small text (eyebrows, stat numbers) — must pass AA",
  },
  { key: "band", label: "Dark band", hint: "Footer, CTA band and other dark full-width sections" },
  { key: "bandInk", label: "Text on dark band", hint: "Text placed on the dark band" },
  { key: "bg", label: "Page background", hint: "Main page background" },
  { key: "surface", label: "Surface", hint: "Alternating section background" },
  { key: "card", label: "Card", hint: "Cards, inputs, menus" },
  { key: "ink", label: "Body text", hint: "Main text colour" },
  { key: "muted", label: "Secondary text", hint: "Captions, helper text" },
  { key: "line", label: "Lines", hint: "1 px borders and dividers" },
  { key: "success", label: "Success", hint: "Form success messages" },
  { key: "error", label: "Error", hint: "Form errors" },
];

/** Fonts allowed in the theme editor. `id` maps to a CSS variable set by next/font in src/lib/fonts.js */
export const FONT_WHITELIST = {
  // Unknown ids fall back to the first entry.
  display: [
    { id: "bodoni", label: "Bodoni Moda (fashion serif)", cssVar: "--font-bodoni" },
    { id: "cormorant", label: "Cormorant Garamond (serif)", cssVar: "--font-cormorant" },
    { id: "marcellus", label: "Marcellus (serif)", cssVar: "--font-marcellus" },
    { id: "jost", label: "Jost (sans)", cssVar: "--font-jost" },
  ],
  body: [
    { id: "figtree", label: "Figtree", cssVar: "--font-figtree" },
    { id: "jost", label: "Jost", cssVar: "--font-jost" },
    { id: "plus-jakarta", label: "Plus Jakarta Sans", cssVar: "--font-jakarta" },
  ],
  data: [
    { id: "figtree", label: "Figtree", cssVar: "--font-figtree" },
    { id: "jost", label: "Jost", cssVar: "--font-jost" },
  ],
};

/** Avni Glam default: bridal rani-wine and antique gold on warm ivory. */
const raniGold = {
  light: {
    primary: "#8C1846",
    primaryInk: "#FFFFFF",
    accent: "#B97F45",
    accentText: "#8A5520",
    band: "#2E0C1E",
    bandInk: "#FBEFE6",
    bg: "#FFFBF7",
    surface: "#FBEDEA",
    card: "#FFFFFF",
    ink: "#2B1822",
    muted: "#6A5460",
    line: "#EFDCD6",
    success: "#2F6B3F",
    error: "#B0261E",
  },
  dark: {
    primary: "#F3A9C2",
    primaryInk: "#2A0B1A",
    accent: "#DDAE78",
    accentText: "#E7BC8B",
    band: "#1E0813",
    bandInk: "#F7E9DF",
    bg: "#170C12",
    surface: "#211219",
    card: "#291821",
    ink: "#F6EAEE",
    muted: "#C3AAB5",
    line: "#402833",
    success: "#7FBF8E",
    error: "#E58A80",
  },
};

/** Softer alternative: blush, ivory, champagne and rose gold with charcoal text. */
const blushRoseGold = {
  light: {
    primary: "#7A3E4A",
    primaryInk: "#FFFFFF",
    accent: "#B7826A",
    accentText: "#8A563F",
    band: "#2B2326",
    bandInk: "#F6EDE6",
    bg: "#FDF9F5",
    surface: "#F8ECE8",
    card: "#FFFFFF",
    ink: "#2A2326",
    muted: "#675A5D",
    line: "#EADBD5",
    success: "#2F6B3F",
    error: "#A3352B",
  },
  dark: {
    primary: "#EDB8C0",
    primaryInk: "#24181B",
    accent: "#D9A98A",
    accentText: "#E2B596",
    band: "#1E1618",
    bandInk: "#F2E6E0",
    bg: "#161112",
    surface: "#1E1719",
    card: "#251C1F",
    ink: "#F2E9E5",
    muted: "#BBABAE",
    line: "#3A2E31",
    success: "#7FBF8E",
    error: "#E58A80",
  },
};

/** Warmer, champagne-led alternative. */
const champagneNoir = {
  light: {
    primary: "#3A2F2B",
    primaryInk: "#FFFFFF",
    accent: "#A0784A",
    accentText: "#80602F",
    band: "#2A221F",
    bandInk: "#F4EBDF",
    bg: "#FCFAF6",
    surface: "#F4ECE1",
    card: "#FFFFFF",
    ink: "#2A2421",
    muted: "#665B54",
    line: "#E6DACB",
    success: "#2F6B3F",
    error: "#A3352B",
  },
  dark: {
    primary: "#E5CBA6",
    primaryInk: "#1C1714",
    accent: "#D2AE7E",
    accentText: "#DDBA8A",
    band: "#1A1512",
    bandInk: "#F1E7DA",
    bg: "#141110",
    surface: "#1C1816",
    card: "#231E1B",
    ink: "#F1E9E1",
    muted: "#B5A99F",
    line: "#383029",
    success: "#7FBF8E",
    error: "#E58A80",
  },
};

/** Deeper mauve for festive seasons. */
const mauveGold = {
  light: {
    primary: "#5E2A4F",
    primaryInk: "#FFFFFF",
    accent: "#9F7536",
    accentText: "#7F5A22",
    band: "#2C1A28",
    bandInk: "#F5EAF0",
    bg: "#FCF8F9",
    surface: "#F5E9EF",
    card: "#FFFFFF",
    ink: "#281F25",
    muted: "#65585F",
    line: "#E8D9E1",
    success: "#2F6B3F",
    error: "#A3352B",
  },
  dark: {
    primary: "#E2B5D3",
    primaryInk: "#1F1420",
    accent: "#D7AE6E",
    accentText: "#E0B97B",
    band: "#1B1019",
    bandInk: "#F2E5EC",
    bg: "#151013",
    surface: "#1D161B",
    card: "#251C22",
    ink: "#F2E8ED",
    muted: "#BAA8B2",
    line: "#3A2D36",
    success: "#7FBF8E",
    error: "#E58A80",
  },
};

const baseTokens = {
  fonts: { display: "bodoni", body: "figtree", data: "figtree" },
  radius: { button: 999, card: 24 },
  density: "comfortable", // comfortable | compact
  buttonStyle: "solid", // solid | outline
};

export const THEME_PRESETS = [
  { slug: "rani-gold", name: "Rani & Gold", tokens: { ...baseTokens, colors: raniGold } },
  { slug: "blush-rose-gold", name: "Blush & Rose Gold", tokens: { ...baseTokens, fonts: { display: "cormorant", body: "jost", data: "jost" }, colors: blushRoseGold } },
  { slug: "champagne-noir", name: "Champagne & Noir", tokens: { ...baseTokens, colors: champagneNoir } },
  {
    slug: "mauve-gold",
    name: "Mauve & Gold",
    tokens: { ...baseTokens, fonts: { display: "marcellus", body: "jost", data: "jost" }, colors: mauveGold },
  },
];

export const DEFAULT_THEME = THEME_PRESETS[0];

/** Pairs that must meet WCAG AA. `min` = required contrast ratio. */
export const CONTRAST_PAIRS = [
  { fg: "ink", bg: "bg", min: 4.5, use: "Body text on page" },
  { fg: "ink", bg: "surface", min: 4.5, use: "Body text on surface" },
  { fg: "ink", bg: "card", min: 4.5, use: "Body text on card" },
  { fg: "muted", bg: "bg", min: 4.5, use: "Secondary text on page" },
  { fg: "muted", bg: "surface", min: 4.5, use: "Secondary text on surface" },
  { fg: "primary", bg: "bg", min: 4.5, use: "Headings / links on page" },
  { fg: "primary", bg: "surface", min: 4.5, use: "Headings / links on surface" },
  { fg: "primaryInk", bg: "primary", min: 4.5, use: "Button and footer text" },
  { fg: "accentText", bg: "bg", min: 4.5, use: "Eyebrow / stat text on page" },
  { fg: "accentText", bg: "surface", min: 4.5, use: "Eyebrow / stat text on surface" },
  { fg: "accent", bg: "bg", min: 3, use: "Accent lines and focus ring (non-text)" },
  { fg: "accent", bg: "band", min: 3, use: "Accent line on dark band" },
  { fg: "bandInk", bg: "band", min: 4.5, use: "Text on dark band (footer, CTA)" },
  { fg: "line", bg: "bg", min: 1.2, use: "Divider visible (decorative)" },
  { fg: "error", bg: "card", min: 4.5, use: "Error text in forms" },
  { fg: "success", bg: "card", min: 4.5, use: "Success text in forms" },
];
