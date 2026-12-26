/**
 * Theme tokens beyond colours (docs/cms/04-Phases.md, phase 3): type scale, buttons, cards, layout,
 * decoration and motion. Every group is optional in a stored theme; missing values come from
 * THEME_STYLE_DEFAULTS, which reproduce the original design exactly. Pure data, client and server.
 */

/** Text roles the owner can size. px values; phone and desktop, the size scales smoothly between. */
export const TYPE_ROLES = [
  { key: "display", label: "Page titles (H1)", min: 24, max: 96 },
  { key: "h2", label: "Section titles (H2)", min: 20, max: 72 },
  { key: "h3", label: "Card and block titles (H3)", min: 16, max: 40 },
  { key: "lead", label: "Intro text", min: 14, max: 26 },
  { key: "body", label: "Body text", min: 13, max: 22 },
  { key: "eyebrow", label: "Script eyebrow (small fancy label)", min: 16, max: 56 },
];

export const THEME_STYLE_DEFAULTS = {
  type: {
    display: { mobile: 38, desktop: 74, weight: 500, tracking: -25, lineHeight: 104 },
    h2: { mobile: 30, desktop: 51, weight: 500, tracking: -22, lineHeight: 110 },
    h3: { mobile: 22, desktop: 28, weight: 600, tracking: -5, lineHeight: 120 },
    lead: { mobile: 17, desktop: 20, weight: 400, tracking: 0, lineHeight: 160 },
    body: { mobile: 16, desktop: 17, weight: 400, tracking: 0, lineHeight: 165 },
    eyebrow: { mobile: 30, desktop: 30, weight: 400, tracking: 0, lineHeight: 100 },
  },
  buttons: { height: 48, paddingX: 26, weight: 500, uppercase: false, tracking: 2 },
  cards: { shadow: "sm", border: true, padding: 10 },
  layout: { container: 1240, sectionMobile: 52, sectionDesktop: 76 },
  decor: { ornaments: true, archFrames: true, pattern: true, petals: true },
  motion: { reveal: true, parallax: true, carouselSpeed: "normal" },
};

export const SCRIPT_FONTS = [
  { id: "pinyon", label: "Pinyon Script (elegant)", cssVar: "--font-script" },
  { id: "display-italic", label: "Heading font in italics (no script)", cssVar: null },
];
export const ACCENT_FONTS = [
  { id: "display", label: "Heading font, italic" },
  { id: "script", label: "Script font" },
  { id: "body", label: "Body font, italic" },
];

export const CARD_SHADOWS = {
  none: "none",
  sm: "0 1px 2px color-mix(in oklab, var(--c-ink) 5%, transparent), 0 6px 16px -8px color-mix(in oklab, var(--c-ink) 14%, transparent)",
  md: "0 12px 30px -14px color-mix(in oklab, var(--c-ink) 30%, transparent)",
  lg: "0 26px 60px -24px color-mix(in oklab, var(--c-ink) 45%, transparent)",
};

export const CAROUSEL_SPEEDS = { slow: 0.5, normal: 0.9, fast: 1.6 };

/** Stored tokens with every style group filled in from the defaults. */
export function withStyleDefaults(tokens = {}) {
  const d = THEME_STYLE_DEFAULTS;
  const type = Object.fromEntries(Object.keys(d.type).map((k) => [k, { ...d.type[k], ...tokens.type?.[k] }]));
  return {
    ...tokens,
    type,
    buttons: { ...d.buttons, ...tokens.buttons },
    cards: { ...d.cards, ...tokens.cards },
    layout: { ...d.layout, ...tokens.layout },
    decor: { ...d.decor, ...tokens.decor },
    motion: { ...d.motion, ...tokens.motion },
    fonts: { script: "pinyon", accent: "display", ...tokens.fonts },
  };
}
