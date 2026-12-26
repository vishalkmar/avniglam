import { describe, expect, it } from "vitest";

import { contrastGrade, contrastRatio, readableOn } from "@/lib/style/contrast";
import { styleAttrs, styleProps, styleVars } from "@/lib/style/css";
import { blockStyleSchema, elementStylesSchema, mergeStyles, sectionStyleSchema } from "@/lib/style/schema";

describe("style schema", () => {
  it("accepts a full section style and refuses free CSS, bad colours and unknown keys", () => {
    const ok = {
      background: { color: "#8C1846", overlay: { color: "#000000", opacity: 40 }, pattern: "dots" },
      text: { color: "#FFFFFF" },
      spacing: { top: "lg", bottom: "md" },
      width: "wide",
      type: { title: { font: "display", desktop: 64, mobile: 36, weight: 500, color: "#FFE0B0" } },
      card: { radius: "lg", shadow: "md", imageRatio: "4:5", columns: { mobile: 1, desktop: 4 } },
      hide: { mobile: false },
    };
    expect(blockStyleSchema.safeParse(ok).success).toBe(true);
    expect(blockStyleSchema.safeParse({ background: { color: "red;}body{display:none" } }).success).toBe(false);
    expect(blockStyleSchema.safeParse({ spacing: { top: "999px" } }).success).toBe(false);
    expect(blockStyleSchema.safeParse({ css: "color:red" }).success).toBe(false);
    expect(blockStyleSchema.safeParse({ type: { title: { weight: 450 } } }).success).toBe(false);
  });

  it("element styles are keyed by safe slot paths", () => {
    expect(elementStylesSchema.safeParse({ "slides.k3.title": { desktop: 40 } }).success).toBe(true);
    expect(elementStylesSchema.safeParse({ "a b<script>": { desktop: 40 } }).success).toBe(false);
  });

  it("merges levels: later wins, undefined never erases, nested objects merge", () => {
    const theme = { spacing: { top: "lg", bottom: "lg" }, text: { color: "#111111" } };
    const section = { spacing: { top: "sm" }, text: { color: undefined } };
    expect(mergeStyles(theme, section)).toEqual({ spacing: { top: "sm", bottom: "lg" }, text: { color: "#111111" } });
  });
});

describe("style to CSS variables", () => {
  it("writes only variables from scales, skips anything invalid", () => {
    const v = styleVars(
      { background: { color: "#8C1846", gradient: { from: "#000000", to: "#ffffff", angle: 90 } }, spacing: { top: "lg" }, type: { title: { desktop: 64, mobile: 36, weight: 600 }, body: { desktop: 18 } } },
      () => undefined,
    );
    expect(v["--sec-bg"]).toBe("#8C1846");
    expect(v["--sec-gradient"]).toBe("linear-gradient(90deg,#000000,#ffffff)");
    expect(v["--sec-pt"]).toMatch(/^clamp\(/);
    // A section's title size overrides the theme's own heading variables inside the section.
    expect(v["--fw-h2"]).toBe("600");
    expect(v["--fs-h2"]).toMatch(/^clamp\(2\.25rem, .*, 4rem\)$/);
    expect(v["--fs-display"]).toBe(v["--fs-h2"]);
    expect(v["--fs-body"]).toBe("1.125rem");
    expect(styleVars({ background: { color: "javascript:alert(1)" }, spacing: { top: "huge" } })).toEqual({});
  });

  it("a background photo URL is quoted and cleaned", () => {
    const v = styleVars({ background: { imageId: "c123" } }, () => 'https://res.cloudinary.com/x/a"b.jpg');
    expect(v["--sec-photo"]).toBe('url("https://res.cloudinary.com/x/ab.jpg")');
    expect(styleVars({ background: { imageId: "c123" } }, () => "javascript:x")["--sec-photo"]).toBeUndefined();
  });

  it("attributes for hide, pattern, hover and alignment", () => {
    expect(styleAttrs({ hide: { mobile: true }, background: { pattern: "dots" }, card: { hover: "zoom" }, align: "center" })).toEqual({
      "data-hide-mobile": "",
      "data-pattern": "dots",
      "data-card-hover": "zoom",
      "data-align": "center",
    });
    expect(styleAttrs({ background: { imageId: "c1", overlay: { color: "#000000", opacity: 40 } }, text: { color: "#ffffff" }, spacing: { top: "sm" }, width: "wide" })).toEqual({
      "data-bg": "photo",
      "data-overlay": "",
      "data-ink": "",
      "data-pt": "",
      "data-width": "wide",
    });
    expect(styleProps(undefined)).toEqual({});
  });
});

describe("section style", () => {
  it("takes an anchor of safe words only", () => {
    expect(sectionStyleSchema.safeParse({ anchor: "our-story" }).success).toBe(true);
    expect(sectionStyleSchema.safeParse({ anchor: "Our Story!" }).success).toBe(false);
    expect(sectionStyleSchema.safeParse({ anchor: "x\"><script>" }).success).toBe(false);
  });

  it("every section type accepts a style and still refuses unknown keys", async () => {
    const { parseSection, SECTIONS } = await import("@/lib/sections/registry");
    for (const [type, def] of Object.entries(SECTIONS)) {
      const ok = parseSection(type, { ...def.defaults, _style: { background: { color: "#000000" }, text: { color: "#FFFFFF" } } });
      expect(ok.success, type).toBe(true);
      expect(parseSection(type, { ...def.defaults, _style: { css: "x" } }).success, type).toBe(false);
    }
  });
});

describe("contrast", () => {
  it("matches WCAG values", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBe(21);
    expect(contrastGrade("#8C1846", "#FFFFFF")).toBe("AAA");
    expect(contrastGrade("#B97F45", "#FFFFFF")).toBe("AA large");
    expect(contrastGrade("#eeeeee", "#ffffff")).toBe("fail");
    expect(readableOn("#8C1846")).toBe("#ffffff");
    expect(readableOn("#FDEADF")).toBe("#1a1014");
  });
});

describe("page style in the page draft", () => {
  it("accepts a page background and text colours; refuses anything else", async () => {
    const { pageDraftSchema } = await import("@/lib/validation/pages");
    const base = { title: "Home", seo: { title: "", description: "", noindex: false }, sections: [] };
    expect(pageDraftSchema.safeParse({ ...base, style: { background: { color: "#FDEADF" }, text: { color: "#2B1822" } } }).success).toBe(true);
    expect(pageDraftSchema.safeParse({ ...base, style: { background: { color: "url(x)" } } }).success).toBe(false);
  });
});

describe("element styles (phase 5)", () => {
  it("turn into a plain style object from scales and checked colours only", async () => {
    const { el, elementStyle, headEl } = await import("@/lib/style/element");
    expect(elementStyle({ desktop: 40, mobile: 28, weight: 600, color: "#FFFFFF", case: "upper", italic: true, background: "#8C1846" })).toEqual({
      fontSize: expect.stringMatching(/^clamp\(1\.75rem, .*, 2\.5rem\)$/),
      fontWeight: 600,
      color: "#FFFFFF",
      backgroundColor: "#8C1846",
      textTransform: "uppercase",
      fontStyle: "italic",
    });
    expect(elementStyle({ color: "red;position:fixed", desktop: 999, case: "x" })).toBeUndefined();
    const data = { _el: { title: { hidden: true }, "slides.0.title": { color: "#000000" } } };
    expect(el(data, "title")).toEqual({ style: undefined, hidden: true });
    expect(el(data, "slides.0.title").style).toEqual({ color: "#000000" });
    expect(headEl({}).title).toEqual({ style: undefined, hidden: false });
  });

  it("every section type stores element styles and refuses bad ones", async () => {
    const { parseSection, SECTIONS } = await import("@/lib/sections/registry");
    for (const [type, def] of Object.entries(SECTIONS)) {
      expect(parseSection(type, { ...def.defaults, _el: { title: { desktop: 48, color: "#FFFFFF" } } }).success, type).toBe(true);
      expect(parseSection(type, { ...def.defaults, _el: { title: { css: "x" } } }).success, type).toBe(false);
    }
  });
});

describe("card styles (phase 6)", () => {
  it("cards: look, parts to hide, button words, columns and carousel settings", () => {
    const ok = {
      card: { background: "#FFFFFF", radius: "none", shadow: "lg", imageRatio: "1:1", hover: "zoom", columns: { mobile: 1, tablet: 2, desktop: 3 }, show: { price: false, badges: false }, labels: { book: "Book on WhatsApp" } },
      carousel: { auto: false, speed: "slow", arrows: true },
    };
    expect(blockStyleSchema.safeParse(ok).success).toBe(true);
    expect(blockStyleSchema.safeParse({ card: { labels: { book: "<b>x</b>" } } }).success).toBe(false);
    expect(blockStyleSchema.safeParse({ card: { show: { secret: false } } }).success).toBe(false);
    expect(blockStyleSchema.safeParse({ card: { columns: { desktop: 9 } } }).success).toBe(false);
    const a = styleAttrs(ok);
    expect(a["data-card-hide"]).toBe("price badges");
    expect(a["data-cols"]).toBe("");
    expect(a["data-card-hover"]).toBe("zoom");
    const v = styleVars(ok);
    expect(v).toMatchObject({ "--card-bg": "#FFFFFF", "--card-radius": "0px", "--card-ratio": "1/1", "--cols-d": "3" });
  });
});
