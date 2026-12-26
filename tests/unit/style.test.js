import { describe, expect, it } from "vitest";

import { contrastGrade, contrastRatio, readableOn } from "@/lib/style/contrast";
import { styleAttrs, styleVars } from "@/lib/style/css";
import { blockStyleSchema, elementStylesSchema, mergeStyles } from "@/lib/style/schema";

describe("style schema", () => {
  it("accepts a full section style and refuses free CSS, bad colours and unknown keys", () => {
    const ok = {
      background: { color: "#8C1846", overlay: { color: "#000000", opacity: 40 }, pattern: "dots" },
      text: { color: "#FFFFFF" },
      spacing: { top: "lg", bottom: "md" },
      width: "wide",
      type: { title: { font: "display", size: "5xl", sizeMobile: "3xl", weight: 500, color: "#FFE0B0" } },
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
    expect(elementStylesSchema.safeParse({ "slides.k3.title": { size: "4xl" } }).success).toBe(true);
    expect(elementStylesSchema.safeParse({ "a b<script>": { size: "4xl" } }).success).toBe(false);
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
      { background: { color: "#8C1846", gradient: { from: "#000000", to: "#ffffff", angle: 90 } }, spacing: { top: "lg" }, type: { title: { size: "5xl", weight: 600 } } },
      () => undefined,
    );
    expect(v["--sec-bg"]).toBe("#8C1846");
    expect(v["--sec-gradient"]).toBe("linear-gradient(90deg,#000000,#ffffff)");
    expect(v["--sec-pt"]).toMatch(/^clamp\(/);
    expect(v["--title-weight"]).toBe("600");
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
