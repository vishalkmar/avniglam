import { HEX } from "./schema.js";

/**
 * Turns a validated style (src/lib/style/schema.js) into CSS custom properties for a wrapper element.
 * Components read only these variables, so one stylesheet serves every combination and no free CSS is
 * ever written into the page. Unknown or invalid values are skipped (the stylesheet default applies).
 */

export const SPACING_CSS = {
  none: "0px",
  xs: "clamp(12px,1.5vw,16px)",
  sm: "clamp(24px,3vw,32px)",
  md: "clamp(40px,5vw,56px)",
  lg: "clamp(56px,7vw,88px)",
  xl: "clamp(72px,9vw,120px)",
  "2xl": "clamp(96px,12vw,160px)",
};
export const FONT_SIZE_CSS = {
  xs: "0.75rem",
  sm: "0.875rem",
  base: "1rem",
  lg: "1.125rem",
  xl: "1.375rem",
  "2xl": "1.75rem",
  "3xl": "2.25rem",
  "4xl": "clamp(2.25rem,1.6rem+2.4vw,3rem)",
  "5xl": "clamp(2.6rem,1.8rem+3.4vw,3.9rem)",
  "6xl": "clamp(3rem,2rem+4.6vw,5rem)",
};
const LINE_HEIGHT_CSS = { tight: "1.1", snug: "1.25", normal: "1.5", relaxed: "1.7" };
const TRACKING_CSS = { tighter: "-0.02em", normal: "0", wide: "0.04em", wider: "0.12em", widest: "0.28em" };
export const RADIUS_CSS = { none: "0px", sm: "8px", md: "14px", lg: "22px", xl: "32px", full: "999px" };
const SHADOW_CSS = {
  none: "none",
  sm: "0 1px 2px rgb(40 15 25/0.06),0 4px 12px -6px rgb(40 15 25/0.12)",
  md: "0 10px 30px -14px rgb(40 15 25/0.3)",
  lg: "0 24px 60px -24px rgb(40 15 25/0.45)",
};
const WIDTH_CSS = { narrow: "760px", normal: "1240px", wide: "1440px", full: "100%" };
const FONT_CSS = { display: "var(--font-display)", body: "var(--font-body)", script: "var(--font-script)", accent: "var(--font-accent)" };
const CASE_CSS = { none: "none", upper: "uppercase", lower: "lowercase", capitalize: "capitalize" };

const hex = (v) => (typeof v === "string" && HEX.test(v) ? v : undefined);
const pick = (map, v) => (Object.hasOwn(map, v) ? map[v] : undefined);

/** CSS variables for one text role, prefixed (e.g. "--title"). */
export function textVars(prefix, t = {}) {
  return {
    [`${prefix}-font`]: pick(FONT_CSS, t.font),
    [`${prefix}-size`]: pick(FONT_SIZE_CSS, t.size),
    [`${prefix}-size-m`]: pick(FONT_SIZE_CSS, t.sizeMobile),
    [`${prefix}-weight`]: Number.isInteger(t.weight) ? String(t.weight) : undefined,
    [`${prefix}-lh`]: pick(LINE_HEIGHT_CSS, t.lineHeight),
    [`${prefix}-tracking`]: pick(TRACKING_CSS, t.tracking),
    [`${prefix}-case`]: pick(CASE_CSS, t.case),
    [`${prefix}-style`]: t.italic === undefined ? undefined : t.italic ? "italic" : "normal",
    [`${prefix}-color`]: hex(t.color),
    [`${prefix}-align`]: ["left", "center", "right"].includes(t.align) ? t.align : undefined,
  };
}

/**
 * @param {object} style a block style (section or page)
 * @param {(id: string) => string | undefined} [mediaUrl] resolves a background photo id to its URL
 * @returns {Record<string, string>} only defined variables
 */
export function styleVars(style = {}, mediaUrl = () => undefined) {
  const bg = style.background ?? {};
  const g = bg.gradient;
  const photo = bg.imageId ? mediaUrl(bg.imageId) : undefined;
  const card = style.card ?? {};
  const vars = {
    "--sec-bg": hex(bg.color),
    "--sec-gradient": g && hex(g.from) && hex(g.to) ? `linear-gradient(${Math.round(g.angle) % 361}deg,${g.from},${g.to})` : undefined,
    "--sec-photo": photo && /^https:\/\/|^\//.test(photo) ? `url("${photo.replace(/["\\\n]/g, "")}")` : undefined,
    "--sec-overlay": bg.overlay && hex(bg.overlay.color) ? bg.overlay.color : undefined,
    "--sec-overlay-opacity": bg.overlay ? String(Math.min(100, Math.max(0, bg.overlay.opacity)) / 100) : undefined,
    "--sec-ink": hex(style.text?.color),
    "--sec-muted": hex(style.text?.muted),
    "--sec-accent": hex(style.text?.accent),
    "--sec-heading": hex(style.text?.heading),
    "--sec-pt": pick(SPACING_CSS, style.spacing?.top),
    "--sec-pb": pick(SPACING_CSS, style.spacing?.bottom),
    "--sec-gap": pick(SPACING_CSS, style.spacing?.gap),
    "--sec-width": pick(WIDTH_CSS, style.width),
    "--sec-radius": pick(RADIUS_CSS, style.radius),
    "--card-bg": hex(card.background),
    "--card-ink": hex(card.textColor),
    "--card-radius": pick(RADIUS_CSS, card.radius),
    "--card-shadow": pick(SHADOW_CSS, card.shadow),
    "--card-border": card.border && hex(card.border.color) ? `${Math.min(4, Math.max(0, card.border.width))}px solid ${card.border.color}` : undefined,
    "--card-pad": pick(SPACING_CSS, card.padding),
    "--card-ratio": typeof card.imageRatio === "string" && /^\d+:\d+$/.test(card.imageRatio) ? card.imageRatio.replace(":", "/") : undefined,
    "--card-fit": ["cover", "contain"].includes(card.imageFit) ? card.imageFit : undefined,
    "--cols-m": card.columns?.mobile ? String(card.columns.mobile) : undefined,
    "--cols-t": card.columns?.tablet ? String(card.columns.tablet) : undefined,
    "--cols-d": card.columns?.desktop ? String(card.columns.desktop) : undefined,
    ...textVars("--title", style.type?.title),
    ...textVars("--body", style.type?.body),
    ...textVars("--eyebrow", style.type?.eyebrow),
  };
  return Object.fromEntries(Object.entries(vars).filter(([, v]) => v !== undefined));
}

/** Data attributes for behaviour that variables cannot express (hide on a device, pattern, hover). */
export function styleAttrs(style = {}) {
  const a = {};
  if (style.hide?.mobile) a["data-hide-mobile"] = "";
  if (style.hide?.desktop) a["data-hide-desktop"] = "";
  if (style.background?.pattern && style.background.pattern !== "none") a["data-pattern"] = style.background.pattern;
  if (style.card?.hover) a["data-card-hover"] = style.card.hover;
  if (style.align === "center") a["data-align"] = "center";
  return a;
}
