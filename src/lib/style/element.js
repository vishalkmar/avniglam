import { fluid } from "../theme/css.js";
import { HEX } from "./schema.js";

/**
 * Styles for single elements (docs/cms phase 5). A section stores them in data._el, keyed by the field's
 * path in the section form: "title", "cta.text", "slides.2.title". Each is a checked text style
 * (src/lib/style/schema.js textStyleSchema). Output is a plain React style object built only from
 * scale values and checked colours, so nothing free-form reaches the page.
 */
const TRACKING = { tighter: "-0.02em", normal: "0", wide: "0.04em", wider: "0.12em", widest: "0.28em" };
const LINE_HEIGHT = { tight: "1.1", snug: "1.25", normal: "1.5", relaxed: "1.7" };
const FONT = { display: "var(--ff-display)", body: "var(--ff-body)", script: "var(--ff-script)", accent: "var(--ff-accent)" };
const CASE = { none: "none", upper: "uppercase", lower: "lowercase", capitalize: "capitalize" };

const int = (v, min, max) => (Number.isInteger(v) && v >= min && v <= max ? v : undefined);
const hex = (v) => (typeof v === "string" && HEX.test(v) ? v : undefined);
const pick = (map, v) => (typeof v === "string" && Object.hasOwn(map, v) ? map[v] : undefined);

/** React style for one element style, or undefined when nothing is set. */
export function elementStyle(t) {
  if (!t || typeof t !== "object") return undefined;
  const d = int(t.desktop, 10, 120);
  const s = {
    fontFamily: pick(FONT, t.font),
    fontSize: d ? fluid(int(t.mobile, 10, 120) ?? d, d) : undefined,
    fontWeight: [300, 400, 500, 600, 700].includes(t.weight) ? t.weight : undefined,
    lineHeight: pick(LINE_HEIGHT, t.lineHeight),
    letterSpacing: pick(TRACKING, t.tracking),
    textTransform: pick(CASE, t.case),
    fontStyle: t.italic === undefined ? undefined : t.italic ? "italic" : "normal",
    color: hex(t.color),
    backgroundColor: hex(t.background),
    textAlign: ["left", "center", "right"].includes(t.align) ? t.align : undefined,
  };
  const out = Object.fromEntries(Object.entries(s).filter(([, v]) => v !== undefined));
  return Object.keys(out).length ? out : undefined;
}

/**
 * Props for the element at `path` in a section's data: { style } (or {} when unstyled).
 * `hidden` is true when the owner chose to hide this element.
 */
export function el(data, path) {
  const t = data?._el?.[path];
  return { style: elementStyle(t), hidden: t?.hidden === true };
}

/** Eyebrow, title and intro of a section heading, ready for <SectionHead el={...} />. */
export function headEl(data, prefix = "") {
  return { eyebrow: el(data, `${prefix}eyebrow`), title: el(data, `${prefix}title`), intro: el(data, `${prefix}intro`) };
}
