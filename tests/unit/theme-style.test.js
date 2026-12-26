import { describe, expect, it } from "vitest";

import { themeTokensSchema } from "@/lib/settings/theme";
import { fluid, themeToCss } from "@/lib/theme/css";
import { THEME_PRESETS } from "@/lib/theme/presets";
import { THEME_STYLE_DEFAULTS, withStyleDefaults } from "@/lib/theme/tokens";

const base = THEME_PRESETS[0].tokens;

describe("theme style tokens (phase 3)", () => {
  it("old themes stay valid; full style groups are accepted; out-of-range values are refused", () => {
    expect(themeTokensSchema.safeParse(base).success).toBe(true);
    expect(themeTokensSchema.safeParse(withStyleDefaults(base)).success).toBe(true);
    expect(themeTokensSchema.safeParse({ ...base, buttons: { ...THEME_STYLE_DEFAULTS.buttons, height: 200 } }).success).toBe(false);
    expect(themeTokensSchema.safeParse({ ...base, type: { h2: { ...THEME_STYLE_DEFAULTS.type.h2, weight: 450 } } }).success).toBe(false);
    expect(themeTokensSchema.safeParse({ ...base, decor: { ornaments: "yes" } }).success).toBe(false);
  });

  it("fluid sizes run from the phone size at 360 px to the desktop size at 1440 px", () => {
    expect(fluid(16, 16)).toBe("1rem");
    const f = fluid(30, 51);
    expect(f).toMatch(/^clamp\(1\.875rem, .*rem \+ .*vw, 3\.1875rem\)$/);
    const [, base, vw] = f.match(/, ([\d.-]+)rem \+ ([\d.]+)vw/);
    const at = (px) => Number(base) * 16 + (Number(vw) / 100) * px;
    expect(Math.round(at(360))).toBe(30);
    expect(Math.round(at(1440))).toBe(51);
  });

  it("prints type, button, card and layout variables, and the defaults match the original design", () => {
    const css = themeToCss(base);
    expect(css).toContain("--fw-display:500;");
    expect(css).toContain("--btn-h:48px;");
    expect(css).toContain("--container:1240px;");
    expect(css).toContain("--sy:76px;--sy-sm:52px;");
    expect(css).not.toContain("display:none");
  });

  it("switches decoration and motion off with fixed rules only, and clamps tampered numbers", () => {
    const css = themeToCss({ ...base, decor: { ornaments: false, archFrames: false, pattern: false, petals: false }, motion: { reveal: false, parallax: false, carouselSpeed: "fast" }, buttons: { height: 9999, paddingX: "1px;}body{x" } });
    expect(css).toContain("[data-ornament]");
    expect(css).toContain(".bg-petal{background-image:none!important}");
    expect(css).toContain("[data-reveal]");
    expect(css).toContain("--decor-petals:0;");
    expect(css).toContain("--carousel-speed:1.6;");
    expect(css).toContain("--btn-h:64px;");
    expect(css).not.toMatch(/body\{x/);
  });
});
