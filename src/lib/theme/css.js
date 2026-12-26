import { isHexColor } from "./contrast.js";
import { COLOR_TOKENS, DEFAULT_THEME, FONT_WHITELIST } from "./presets.js";
import { CARD_SHADOWS, CAROUSEL_SPEEDS, THEME_STYLE_DEFAULTS, TYPE_ROLES } from "./tokens.js";

/**
 * Turns a theme's tokens (from DB or preset) into a CSS string of custom properties.
 * Every value is validated against a strict allow-list before it is printed, so a tampered
 * Theme row can never inject CSS or markup (values are hex colours, whitelisted font ids, bounded numbers).
 */

const toKebab = (key) => key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);

function safeColor(value, fallback) {
  return isHexColor(value) ? value.trim() : fallback;
}

function fontVar(kind, id) {
  const list = FONT_WHITELIST[kind];
  const found = list.find((f) => f.id === id) ?? list[0];
  return `var(${found.cssVar})`;
}

function clampInt(value, min, max, fallback) {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

function colorBlock(colors, fallbackColors) {
  return COLOR_TOKENS.map(
    ({ key }) => `--c-${toKebab(key)}:${safeColor(colors?.[key], fallbackColors[key])};`,
  ).join("");
}

/** A size that grows smoothly from the phone value (360 px wide) to the desktop value (1440 px). */
export function fluid(mobile, desktop) {
  const m = mobile / 16;
  const d = desktop / 16;
  if (m === d) return `${m}rem`;
  const slope = (d - m) / (1440 - 360);
  const lo = Math.min(m, d);
  const hi = Math.max(m, d);
  return `clamp(${lo}rem, ${+(m - slope * 360).toFixed(4)}rem + ${+(slope * 100 * 16).toFixed(4)}vw, ${hi}rem)`;
}

/** Type scale, buttons, cards, layout (phase 3). Every number is clamped to its allowed range. */
function styleBlock(t) {
  const d = THEME_STYLE_DEFAULTS;
  let css = "";
  for (const r of TYPE_ROLES) {
    const v = { ...d.type[r.key], ...t.type?.[r.key] };
    const m = clampInt(v.mobile, r.min, r.max, d.type[r.key].mobile);
    const dk = clampInt(v.desktop, r.min, r.max, d.type[r.key].desktop);
    const w = [300, 400, 500, 600, 700].includes(v.weight) ? v.weight : d.type[r.key].weight;
    css +=
      `--fs-${r.key}:${fluid(m, dk)};--fw-${r.key}:${w};` +
      `--ls-${r.key}:${clampInt(v.tracking, -50, 300, 0) / 1000}em;--lh-${r.key}:${clampInt(v.lineHeight, 90, 200, 120) / 100};`;
  }
  const b = { ...d.buttons, ...t.buttons };
  css +=
    `--btn-h:${clampInt(b.height, 36, 64, 48)}px;--btn-px:${clampInt(b.paddingX, 12, 48, 26)}px;` +
    `--btn-fw:${[400, 500, 600, 700].includes(b.weight) ? b.weight : 500};--btn-case:${b.uppercase === true ? "uppercase" : "none"};` +
    `--btn-ls:${clampInt(b.tracking, 0, 200, 20) / 1000}em;`;
  const c = { ...d.cards, ...t.cards };
  css +=
    `--card-shadow-d:${CARD_SHADOWS[c.shadow] ?? CARD_SHADOWS.sm};--card-ring:${c.border === false ? "transparent" : "var(--hairline)"};` +
    `--card-pad-d:${clampInt(c.padding, 0, 32, 10)}px;`;
  const l = { ...d.layout, ...t.layout };
  css += `--container:${clampInt(l.container, 960, 1600, 1240)}px;`;
  const m = { ...d.motion, ...t.motion };
  css += `--carousel-speed:${CAROUSEL_SPEEDS[m.carouselSpeed] ?? CAROUSEL_SPEEDS.normal};--decor-petals:${t.decor?.petals === false ? 0 : 1};`;
  return css;
}

/** Rules that switch decoration and motion off (phase 3). Only fixed text, no values from the theme. */
function switches(t, scope) {
  const s = scope === ":root" ? "" : `${scope} `;
  const dec = { ...THEME_STYLE_DEFAULTS.decor, ...t.decor };
  const mo = { ...THEME_STYLE_DEFAULTS.motion, ...t.motion };
  let css = "";
  if (!dec.ornaments) css += `${s}[data-ornament],${s}.rule-gold{display:none!important}${s}.frame-gold::before,${s}.frame-offset::after{display:none}`;
  if (!dec.archFrames) css += `${s}.arch{border-radius:var(--r-card)!important}`;
  if (!dec.pattern) css += `${s}.bg-petal{background-image:none!important}`;
  if (!mo.reveal) css += `${s}[data-reveal],${s}.hero-in *{animation:none!important;opacity:1!important;transform:none!important;filter:none!important}`;
  if (!mo.parallax) css += `${s}.parallax-y,${s}.photo-open,${s}.stack-card{animation:none!important;transform:none!important}`;
  return css;
}

/**
 * @param {object} tokens Theme.tokens JSON
 * @param {string} [scope] CSS selector the variables apply to (":root" for the site, a class for live previews).
 *   Only simple class/root selectors are accepted.
 * @returns {string} CSS text for a <style> element
 */
export function themeToCss(tokens, scope = ":root") {
  if (!/^(:root|\.[a-z][a-z0-9-]{0,40})$/.test(scope)) scope = ":root";
  const fallback = DEFAULT_THEME.tokens;
  const t = tokens && typeof tokens === "object" ? tokens : fallback;
  const light = colorBlock(t.colors?.light, fallback.colors.light);
  const dark = colorBlock(t.colors?.dark, fallback.colors.dark);
  const fonts = t.fonts ?? fallback.fonts;
  const radiusBtn = clampInt(t.radius?.button, 0, 999, 999);
  const radiusCard = clampInt(t.radius?.card, 0, 40, 24);
  const compact = t.density === "compact";
  // Section spacing: the layout values when set, else the older comfortable/compact choice.
  const syD = t.layout ? clampInt(t.layout.sectionDesktop, 32, 200, 76) : compact ? 60 : 76;
  const syM = t.layout ? clampInt(t.layout.sectionMobile, 24, 120, 52) : compact ? 44 : 52;
  const scriptVar = fonts.script === "display-italic" ? "var(--ff-display)" : "var(--font-script),cursive";
  const accentVar = { script: "var(--font-script),cursive", body: "var(--ff-body)" }[fonts.accent] ?? "var(--ff-display)";

  const shared =
    `--ff-display:${fontVar("display", fonts.display)};` +
    `--ff-body:${fontVar("body", fonts.body)};` +
    // No monospace anywhere: "data" text (CAS numbers, specs, figures) uses the body font with tabular numbers.
    `--ff-data:var(--ff-body);` +
    `--r-btn:${radiusBtn}px;--r-card:${radiusCard}px;` +
    `--sy:${syD}px;--sy-sm:${syM}px;--ff-script:${scriptVar};--ff-accent:${accentVar};` +
    styleBlock(t);

  const darkSel = scope === ":root" ? ':root[data-theme="dark"]' : `${scope}[data-theme="dark"]`;
  const outline =
    t.buttonStyle === "outline"
      ? `${scope} [data-btn="primary"]{background-color:transparent;color:var(--c-primary);}` +
        `${scope} [data-btn="primary"]:hover{background-color:color-mix(in oklab,var(--c-primary) 8%,transparent);}`
      : "";
  return `${scope}{${shared}${light}}${darkSel}{${dark}color-scheme:dark;}${outline}${switches(t, scope)}`;
}

/** Theme mode attribute for <html data-theme>. */
export function themeMode(theme) {
  return theme?.mode === "DARK" ? "dark" : "light";
}
