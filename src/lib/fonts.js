import { Bodoni_Moda, Cormorant_Garamond, Figtree, Jost, Marcellus, Pinyon_Script, Plus_Jakarta_Sans } from "next/font/google";

/**
 * Every font in the theme whitelist is self-hosted by next/font (no request to Google at runtime).
 * Avni Glam default: Bodoni Moda (fashion-magazine serif) for headings, Figtree for clean modern text, and
 * Pinyon Script for a few decorative words.
 * Only the default pair is preloaded; the others download only if a theme switches to them.
 */

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-bodoni",
  display: "swap",
});
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });
const script = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--font-script", display: "swap", preload: false });
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
  preload: false,
});
const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-jost",
  display: "swap",
  preload: false,
});
const marcellus = Marcellus({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-marcellus",
  display: "swap",
  preload: false,
});
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
  preload: false,
});

/** All font CSS-variable classes; put on <html> once. */
export const fontVariables = [bodoni, figtree, script, cormorant, jost, marcellus, jakarta].map((f) => f.variable).join(" ");
