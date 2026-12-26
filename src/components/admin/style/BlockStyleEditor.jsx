"use client";

import { useEffect, useState } from "react";

import { Checkbox, Field, Input } from "@/components/ui/Field";
import { Alert } from "@/components/ui/Static";
import { contrastGrade } from "@/lib/style/contrast";
import { HEX, SPACING } from "@/lib/style/schema";

import { CardStyleEditor } from "./CardStyleEditor";
import { BackgroundField, ColorField, StepField } from "./StyleFields";

/**
 * Style tab for a section (or a whole page): background, text colours, spacing, width, height,
 * text sizes, visibility. Edits a style object (src/lib/style/schema.js); empty values mean "theme".
 */

const SWATCH_VARS = [
  ["--c-primary", "Primary"],
  ["--c-accent", "Accent"],
  ["--c-band", "Dark band"],
  ["--c-bg", "Page background"],
  ["--c-surface", "Surface"],
  ["--c-card", "Card"],
  ["--c-ink", "Body text"],
  ["--c-muted", "Secondary text"],
];

/** The live theme's colours, read from the admin page (same theme variables as the website). */
export function useThemeSwatches() {
  const [list, setList] = useState([]);
  useEffect(() => {
    const css = getComputedStyle(document.documentElement);
    const found = SWATCH_VARS.map(([v, label]) => ({ value: css.getPropertyValue(v).trim().toUpperCase(), label })).filter((s) => HEX.test(s.value));
    const all = [...found, { value: "#FFFFFF", label: "White" }, { value: "#000000", label: "Black" }];
    setList(all.filter((s, i) => all.findIndex((x) => x.value === s.value) === i)); // eslint-disable-line react-hooks/set-state-in-effect -- read once from the page's CSS after mount
  }, []);
  return list;
}

/** Remove empty values so the stored style holds only what was set. */
function clean(v) {
  if (Array.isArray(v) || v === null || typeof v !== "object") return v;
  const out = {};
  for (const [k, x] of Object.entries(v)) {
    const c = clean(x);
    if (c === undefined || c === "" || (c && typeof c === "object" && !Array.isArray(c) && !Object.keys(c).length)) continue;
    out[k] = c;
  }
  return Object.keys(out).length ? out : undefined;
}

const SPACE_LABELS = { none: "None", xs: "Tiny", sm: "Small", md: "Medium", lg: "Large", xl: "X-Large", "2xl": "Huge" };

function TypeRow({ label, value = {}, onChange, swatches, min = 12, max = 96 }) {
  const set = (patch) => onChange({ ...value, ...patch });
  const on = value.desktop !== undefined;
  return (
    <fieldset className="grid gap-3 rounded-card bg-surface p-4 sm:grid-cols-2">
      <legend className="px-1 text-label text-ink">{label}</legend>
      <Checkbox label="Own size for this block" checked={on} onChange={(e) => set(e.target.checked ? { desktop: Math.round((min + max) / 3), mobile: undefined } : { desktop: undefined, mobile: undefined })} className="sm:col-span-2" />
      {on ? (
        <>
          <Field label={`Desktop: ${value.desktop}px`}>
            <input type="range" min={min} max={max} value={value.desktop} onChange={(e) => set({ desktop: Number(e.target.value) })} className="accent-[var(--c-primary)]" />
          </Field>
          <Field label={`Phone: ${value.mobile ?? value.desktop}px`}>
            <input type="range" min={min} max={max} value={value.mobile ?? value.desktop} onChange={(e) => set({ mobile: Number(e.target.value) })} className="accent-[var(--c-primary)]" />
          </Field>
        </>
      ) : null}
      <StepField label="Weight" value={value.weight} steps={[300, 400, 500, 600, 700]} labels={{ 300: "Light", 400: "Normal", 500: "Medium", 600: "Semi", 700: "Bold" }} onChange={(weight) => set({ weight })} />
      {label.startsWith("Titles") ? <ColorField label="Colour" value={value.color} onChange={(color) => set({ color })} swatches={swatches} /> : null}
    </fieldset>
  );
}

/**
 * @param {{ value: object|undefined, onChange: (style|undefined) => void, kind?: "section"|"page" }} props
 */
export function BlockStyleEditor({ value = {}, onChange, kind = "section", cards = null }) {
  const swatches = useThemeSwatches();
  const set = (key, v) => onChange(clean({ ...value, [key]: v }));
  const sub = (key, patch) => set(key, { ...value[key], ...patch });
  const bg = value.background?.color ?? value.background?.gradient?.from;
  const warn = bg && value.text?.color && contrastGrade(value.text.color, bg) === "fail";
  // The theme's accent (italic title words, eyebrows) may not suit a new background: say so.
  const [themeAccent, setThemeAccent] = useState("");
  useEffect(() => setThemeAccent(getComputedStyle(document.documentElement).getPropertyValue("--c-accent-text").trim()), []); // eslint-disable-line react-hooks/set-state-in-effect -- read once from the page's CSS
  const accentWarn = bg && !value.text?.accent && HEX.test(themeAccent) && contrastGrade(themeAccent, bg, { large: true }) === "fail";

  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm text-muted">
        {kind === "page"
          ? "Applies to every section of this page that has the normal light background. A section's own style wins."
          : "Only what you set here changes; everything else follows the theme. Reset returns a value to the theme."}
      </p>

      <section className="flex flex-col gap-4">
        <h3 className="text-h4 text-primary">Background</h3>
        <BackgroundField value={value.background} onChange={(v) => set("background", v)} swatches={swatches} />
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <h3 className="text-h4 text-primary sm:col-span-2">Text colours</h3>
        <ColorField label="Headings" value={value.text?.heading} onChange={(heading) => sub("text", { heading })} swatches={swatches} against={bg} large />
        <ColorField label="Body text" value={value.text?.color} onChange={(color) => sub("text", { color })} swatches={swatches} against={bg} />
        <ColorField label="Secondary text" value={value.text?.muted} onChange={(muted) => sub("text", { muted })} swatches={swatches} against={bg} />
        <ColorField label="Accent (eyebrows, italic words)" value={value.text?.accent} onChange={(accent) => sub("text", { accent })} swatches={swatches} against={bg} large />
        {warn ? (
          <Alert tone="error" className="sm:col-span-2">
            The body text colour is hard to read on this background. Choose a lighter or darker one.
          </Alert>
        ) : null}
        {accentWarn ? (
          <Alert tone="info" className="sm:col-span-2">
            The italic words in titles and the eyebrow use the theme accent, which is hard to read on this background. Pick an Accent colour above.
          </Alert>
        ) : null}
      </section>

      {cards ? (
        <section className="flex flex-col gap-4">
          <h3 className="text-h4 text-primary">Cards</h3>
          <CardStyleEditor
            card={value.card}
            carousel={value.carousel}
            onCard={(card) => set("card", card)}
            onCarousel={cards.carousel ? (carousel) => set("carousel", carousel) : null}
            swatches={swatches}
            parts={cards.parts}
          />
        </section>
      ) : null}

      {kind === "section" ? (
        <>
          <section className="grid gap-4">
            <h3 className="text-h4 text-primary">Spacing and size</h3>
            <StepField label="Space above" value={value.spacing?.top} steps={SPACING} labels={SPACE_LABELS} onChange={(top) => sub("spacing", { top })} />
            <StepField label="Space below" value={value.spacing?.bottom} steps={SPACING} labels={SPACE_LABELS} onChange={(bottom) => sub("spacing", { bottom })} />
            <StepField label="Content width" value={value.width} steps={["narrow", "normal", "wide", "full"]} labels={{ narrow: "Narrow", normal: "Normal", wide: "Wide", full: "Full" }} onChange={(width) => set("width", width)} />
            <StepField label="Minimum height" value={value.height} steps={["auto", "short", "medium", "tall", "screen"]} labels={{ auto: "Auto", short: "Short", medium: "Medium", tall: "Tall", screen: "Full screen" }} onChange={(height) => set("height", height)} />
            <StepField label="Text alignment" value={value.align} steps={["left", "center"]} labels={{ left: "Left", center: "Centre" }} onChange={(align) => set("align", align)} />
          </section>

          <section className="flex flex-col gap-3">
            <h3 className="text-h4 text-primary">Text sizes in this block</h3>
            <TypeRow label="Titles (H1 and H2)" value={value.type?.title} onChange={(title) => sub("type", { title })} swatches={swatches} min={20} max={110} />
            <TypeRow label="Body and intro text" value={value.type?.body} onChange={(body) => sub("type", { body })} swatches={swatches} min={12} max={28} />
            <TypeRow label="Script eyebrow" value={value.type?.eyebrow} onChange={(eyebrow) => sub("type", { eyebrow })} swatches={swatches} min={14} max={64} />
          </section>

          <section className="grid gap-4 sm:grid-cols-2">
            <h3 className="text-h4 text-primary sm:col-span-2">Visibility and link</h3>
            <Checkbox label="Hide on phones" checked={Boolean(value.hide?.mobile)} onChange={(e) => sub("hide", { mobile: e.target.checked || undefined })} />
            <Checkbox label="Hide on desktop" checked={Boolean(value.hide?.desktop)} onChange={(e) => sub("hide", { desktop: e.target.checked || undefined })} />
            <Field label="Link name (anchor)" hint="Menu links can jump here, e.g. /about#our-story" className="sm:col-span-2">
              <Input value={value.anchor ?? ""} maxLength={60} onChange={(e) => set("anchor", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-") || undefined)} />
            </Field>
          </section>
        </>
      ) : null}
    </div>
  );
}
