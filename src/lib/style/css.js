import { fluid } from "../theme/css.js";
import { HEX } from "./schema.js";

/**
 * Turns a validated style (src/lib/style/schema.js) into CSS custom properties and data attributes for
 * a wrapper element. Components read only variables, so one stylesheet (the "Section and page styles"
 * block in globals.css) serves every combination and no free CSS is written into the page.
 * Text sizes override the theme's own variables (--fs-h2, --fs-body…) inside the wrapper, so every
 * heading and paragraph of that section follows without any change to the section components.
 * Unknown or invalid values are skipped: the theme value applies.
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
export const RADIUS_CSS = { none: "0px", sm: "8px", md: "14px", lg: "22px", xl: "32px", full: "999px" };
const SHADOW_CSS = {
  none: "none",
  sm: "0 1px 2px rgb(40 15 25/0.06),0 4px 12px -6px rgb(40 15 25/0.12)",
  md: "0 10px 30px -14px rgb(40 15 25/0.3)",
  lg: "0 24px 60px -24px rgb(40 15 25/0.45)",
};
const WIDTH_CSS = { narrow: "760px", normal: "1240px", wide: "1440px", full: "100vw" };
const HEIGHT_CSS = { short: "360px", medium: "520px", tall: "680px", screen: "calc(100svh - var(--header-h))" };
const LINE_HEIGHT_CSS = { tight: "1.1", snug: "1.25", normal: "1.5", relaxed: "1.7" };
const TRACKING_CSS = { tighter: "-0.02em", normal: "0", wide: "0.04em", wider: "0.12em", widest: "0.28em" };
const FONT_CSS = { display: "var(--ff-display)", body: "var(--ff-body)", script: "var(--ff-script)", accent: "var(--ff-accent)" };
const CASE_CSS = { none: "none", upper: "uppercase", lower: "lowercase", capitalize: "capitalize" };

const hex = (v) => (typeof v === "string" && HEX.test(v) ? v : undefined);
const pick = (map, v) => (typeof v === "string" && Object.hasOwn(map, v) ? map[v] : undefined);
const int = (v, min, max) => (Number.isInteger(v) && v >= min && v <= max ? v : undefined);

/** Size of a text role: desktop px, optional phone px (grows smoothly in between). */
export function textSize(t = {}) {
  const d = int(t.desktop, 10, 120);
  if (!d) return undefined;
  return fluid(int(t.mobile, 10, 120) ?? d, d);
}

/**
 * Theme variables a text role overrides. `roles` lists the theme roles it stands for, e.g. a section
 * title is both "h2" and "display" (the first heading of a banner).
 */
function roleVars(roles, t = {}) {
  const out = {};
  const size = textSize(t);
  const weight = [300, 400, 500, 600, 700].includes(t.weight) ? String(t.weight) : undefined;
  for (const r of roles) {
    out[`--fs-${r}`] = size;
    out[`--fw-${r}`] = weight;
    out[`--lh-${r}`] = pick(LINE_HEIGHT_CSS, t.lineHeight);
    out[`--ls-${r}`] = pick(TRACKING_CSS, t.tracking);
  }
  return out;
}

/** Variables for one element (phase 5): its own size, font, colour and case. */
export function textVars(prefix, t = {}) {
  return {
    [`${prefix}-font`]: pick(FONT_CSS, t.font),
    [`${prefix}-size`]: textSize(t),
    [`${prefix}-weight`]: [300, 400, 500, 600, 700].includes(t.weight) ? String(t.weight) : undefined,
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
  const type = style.type ?? {};
  const vars = {
    "--sec-bg": hex(bg.color),
    "--sec-gradient": g && hex(g.from) && hex(g.to) ? `linear-gradient(${int(g.angle, 0, 360) ?? 135}deg,${g.from},${g.to})` : undefined,
    "--sec-photo": photo && /^(https:\/\/|\/)/.test(photo) ? `url("${photo.replace(/["\\\n\r]/g, "")}")` : undefined,
    "--sec-overlay": bg.overlay && hex(bg.overlay.color) ? bg.overlay.color : undefined,
    "--sec-overlay-opacity": bg.overlay && int(bg.overlay.opacity, 0, 100) !== undefined ? `${bg.overlay.opacity}%` : undefined,
    "--sec-ink": hex(style.text?.color),
    "--sec-muted": hex(style.text?.muted),
    "--sec-accent": hex(style.text?.accent),
    "--sec-heading": hex(style.text?.heading),
    "--sec-pt": pick(SPACING_CSS, style.spacing?.top),
    "--sec-pb": pick(SPACING_CSS, style.spacing?.bottom),
    "--sec-gap": pick(SPACING_CSS, style.spacing?.gap),
    "--sec-width": pick(WIDTH_CSS, style.width),
    "--sec-min-h": pick(HEIGHT_CSS, style.height),
    "--sec-radius": pick(RADIUS_CSS, style.radius),
    "--card-bg": hex(card.background),
    "--card-ink": hex(card.textColor),
    "--card-radius": pick(RADIUS_CSS, card.radius),
    "--card-shadow-d": pick(SHADOW_CSS, card.shadow),
    "--card-ring": card.border && hex(card.border.color) ? card.border.color : undefined,
    "--card-pad-d": pick(SPACING_CSS, card.padding),
    "--card-ratio": typeof card.imageRatio === "string" && /^\d+:\d+$/.test(card.imageRatio) ? card.imageRatio.replace(":", "/") : undefined,
    "--card-fit": ["cover", "contain"].includes(card.imageFit) ? card.imageFit : undefined,
    "--cols-m": card.columns?.mobile ? String(card.columns.mobile) : undefined,
    "--cols-t": card.columns?.tablet ? String(card.columns.tablet) : undefined,
    "--cols-d": card.columns?.desktop ? String(card.columns.desktop) : undefined,
    "--ff-display": pick(FONT_CSS, type.title?.font),
    "--ff-body": pick(FONT_CSS, type.body?.font),
    ...roleVars(["h2", "display"], type.title),
    ...roleVars(["body", "lead"], type.body),
    ...roleVars(["eyebrow"], type.eyebrow),
  };
  return Object.fromEntries(Object.entries(vars).filter(([, v]) => v !== undefined));
}

/** Data attributes: they switch on the matching rules in globals.css only where a value is set. */
export function styleAttrs(style = {}) {
  const a = {};
  const bg = style.background ?? {};
  if (bg.imageId) a["data-bg"] = "photo";
  else if (bg.gradient) a["data-bg"] = "gradient";
  else if (bg.color) a["data-bg"] = "color";
  if (bg.overlay) a["data-overlay"] = "";
  if (bg.pattern && bg.pattern !== "none") a["data-pattern"] = bg.pattern;
  if (style.text?.color) a["data-ink"] = "";
  if (style.text?.muted) a["data-muted"] = "";
  if (style.text?.accent) a["data-accent"] = "";
  if (style.text?.heading) a["data-heading"] = "";
  if (style.spacing?.top) a["data-pt"] = "";
  if (style.spacing?.bottom) a["data-pb"] = "";
  if (style.width) a["data-width"] = style.width;
  if (style.height && style.height !== "auto") a["data-height"] = "";
  if (style.align === "center") a["data-align"] = "center";
  if (style.type?.title?.color) a["data-title-color"] = "";
  if (style.hide?.mobile) a["data-hide-mobile"] = "";
  if (style.hide?.desktop) a["data-hide-desktop"] = "";
  if (style.card?.hover) a["data-card-hover"] = style.card.hover;
  const hidden = Object.entries(style.card?.show ?? {}).filter(([, v]) => v === false).map(([k]) => k);
  if (hidden.length) a["data-card-hide"] = hidden.filter((k) => /^[a-z]+$/.test(k)).join(" ");
  if (style.card?.columns) a["data-cols"] = "";
  return a;
}

/** Wrapper props for a style: { style, ...data attributes }. */
export function styleProps(style, mediaUrl) {
  if (!style || typeof style !== "object") return {};
  const vars = styleVars(style, mediaUrl);
  if (style.type?.title?.color && HEX.test(style.type.title.color)) vars["--sec-title-color"] = style.type.title.color;
  return { style: vars, ...styleAttrs(style) };
}
