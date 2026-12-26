/**
 * WCAG 2.1 contrast between two #rrggbb colours, shared by the style editors (warning badge) and tests.
 * AA needs 4.5:1 for normal text and 3:1 for large text (24 px, or 19 px bold) and UI parts.
 */
function channel(c) {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex ?? "");
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

/** Ratio from 1 to 21, rounded to 2 decimals; null for an invalid colour. */
export function contrastRatio(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  if (la === null || lb === null) return null;
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
}

/** "AAA" | "AA" | "AA large" | "fail" for text of the given size. */
export function contrastGrade(fg, bg, { large = false } = {}) {
  const r = contrastRatio(fg, bg);
  if (r === null) return "fail";
  if (r >= (large ? 4.5 : 7)) return "AAA";
  if (r >= (large ? 3 : 4.5)) return "AA";
  if (!large && r >= 3) return "AA large";
  return "fail";
}

/** Black or white, whichever reads better on the background (used to suggest a text colour). */
export const readableOn = (bg) => ((contrastRatio("#ffffff", bg) ?? 0) >= (contrastRatio("#1a1014", bg) ?? 0) ? "#ffffff" : "#1a1014");
