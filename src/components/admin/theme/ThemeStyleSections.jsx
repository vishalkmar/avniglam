"use client";

import { Checkbox, Field, Select } from "@/components/ui/Field";
import { ACCENT_FONTS, CARD_SHADOWS, CAROUSEL_SPEEDS, SCRIPT_FONTS, TYPE_ROLES } from "@/lib/theme/tokens";

/**
 * Theme editor sections for phase 3 tokens: typography, buttons, cards, layout, decoration, motion.
 * `t` is the theme tokens with defaults filled in (withStyleDefaults); `set(group, patch)` merges a change.
 */

function Range({ label, value, min, max, step = 1, unit = "px", onChange, format }) {
  return (
    <Field label={`${label}: ${format ? format(value) : `${value}${unit}`}`}>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="accent-[var(--c-primary)]" />
    </Field>
  );
}

const Section = ({ title, hint, children }) => (
  <section className="grid gap-5 surface-card p-5 md:grid-cols-2">
    <div className="flex flex-col gap-1 md:col-span-2">
      <h2 className="text-h4 text-primary">{title}</h2>
      {hint ? <p className="text-sm text-muted">{hint}</p> : null}
    </div>
    {children}
  </section>
);

export function ThemeStyleSections({ t, set, setFonts }) {
  return (
    <>
      <Section title="Typography" hint="Sizes for phones and for desktop; in between, text grows smoothly.">
        <Field label="Script font (eyebrows like “Start here”)">
          <Select value={t.fonts.script} onChange={(e) => setFonts({ script: e.target.value })}>
            {SCRIPT_FONTS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Accent words in titles (*like this*)">
          <Select value={t.fonts.accent} onChange={(e) => setFonts({ accent: e.target.value })}>
            {ACCENT_FONTS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </Select>
        </Field>
        {TYPE_ROLES.map((r) => {
          const v = t.type[r.key];
          const upd = (patch) => set("type", { [r.key]: { ...v, ...patch } });
          return (
            <fieldset key={r.key} className="grid gap-3 rounded-card bg-surface p-4 sm:grid-cols-2 md:col-span-2 xl:grid-cols-3">
              <legend className="px-1 text-label text-ink">{r.label}</legend>
              <Range label="Phone" value={v.mobile} min={r.min} max={r.max} onChange={(mobile) => upd({ mobile })} />
              <Range label="Desktop" value={v.desktop} min={r.min} max={r.max} onChange={(desktop) => upd({ desktop })} />
              <Field label="Weight">
                <Select value={String(v.weight)} onChange={(e) => upd({ weight: Number(e.target.value) })}>
                  {[300, 400, 500, 600, 700].map((w) => (
                    <option key={w} value={w}>
                      {{ 300: "Light", 400: "Regular", 500: "Medium", 600: "Semibold", 700: "Bold" }[w]}
                    </option>
                  ))}
                </Select>
              </Field>
              <Range label="Letter spacing" value={v.tracking} min={-50} max={150} unit="" format={(x) => `${(x / 1000).toFixed(3)} em`} onChange={(tracking) => upd({ tracking })} />
              <Range label="Line height" value={v.lineHeight} min={90} max={200} unit="%" onChange={(lineHeight) => upd({ lineHeight })} />
            </fieldset>
          );
        })}
      </Section>

      <Section title="Buttons" hint="Normal size; small and large buttons follow it.">
        <Range label="Height" value={t.buttons.height} min={36} max={64} onChange={(height) => set("buttons", { height })} />
        <Range label="Side padding" value={t.buttons.paddingX} min={12} max={48} onChange={(paddingX) => set("buttons", { paddingX })} />
        <Field label="Text weight">
          <Select value={String(t.buttons.weight)} onChange={(e) => set("buttons", { weight: Number(e.target.value) })}>
            {[400, 500, 600, 700].map((w) => (
              <option key={w} value={w}>
                {{ 400: "Regular", 500: "Medium", 600: "Semibold", 700: "Bold" }[w]}
              </option>
            ))}
          </Select>
        </Field>
        <Range label="Letter spacing" value={t.buttons.tracking} min={0} max={200} unit="" format={(x) => `${(x / 1000).toFixed(3)} em`} onChange={(tracking) => set("buttons", { tracking })} />
        <Checkbox label="CAPITAL LETTERS" checked={t.buttons.uppercase} onChange={(e) => set("buttons", { uppercase: e.target.checked })} />
      </Section>

      <Section title="Cards" hint="Default look of service cards. A section can change it later.">
        <Field label="Shadow">
          <Select value={t.cards.shadow} onChange={(e) => set("cards", { shadow: e.target.value })}>
            {Object.keys(CARD_SHADOWS).map((k) => (
              <option key={k} value={k}>
                {{ none: "None", sm: "Soft", md: "Medium", lg: "Strong" }[k]}
              </option>
            ))}
          </Select>
        </Field>
        <Range label="Inner padding" value={t.cards.padding} min={0} max={32} onChange={(padding) => set("cards", { padding })} />
        <Checkbox label="Thin outline around cards" checked={t.cards.border} onChange={(e) => set("cards", { border: e.target.checked })} />
      </Section>

      <Section title="Layout">
        <Range label="Content width" value={t.layout.container} min={960} max={1600} step={20} onChange={(container) => set("layout", { container })} />
        <div />
        <Range label="Space between sections, phone" value={t.layout.sectionMobile} min={24} max={120} step={4} onChange={(sectionMobile) => set("layout", { sectionMobile })} />
        <Range label="Space between sections, desktop" value={t.layout.sectionDesktop} min={32} max={200} step={4} onChange={(sectionDesktop) => set("layout", { sectionDesktop })} />
      </Section>

      <Section title="Decoration">
        <Checkbox label="Gold lines and lotus ornaments" checked={t.decor.ornaments} onChange={(e) => set("decor", { ornaments: e.target.checked })} />
        <Checkbox label="Arch-shaped photo frames" checked={t.decor.archFrames} onChange={(e) => set("decor", { archFrames: e.target.checked })} />
        <Checkbox label="Dot pattern on soft backgrounds" checked={t.decor.pattern} onChange={(e) => set("decor", { pattern: e.target.checked })} />
        <Checkbox label="Floating 3D petals on the home hero (desktop)" checked={t.decor.petals} onChange={(e) => set("decor", { petals: e.target.checked })} />
      </Section>

      <Section title="Motion" hint="Visitors who ask their device for less motion never see these.">
        <Checkbox label="Fade in sections while scrolling" checked={t.motion.reveal} onChange={(e) => set("motion", { reveal: e.target.checked })} />
        <Checkbox label="Parallax photos and stacking packages" checked={t.motion.parallax} onChange={(e) => set("motion", { parallax: e.target.checked })} />
        <Field label="Carousel speed">
          <Select value={t.motion.carouselSpeed} onChange={(e) => set("motion", { carouselSpeed: e.target.value })}>
            {Object.keys(CAROUSEL_SPEEDS).map((k) => (
              <option key={k} value={k}>
                {{ slow: "Slow", normal: "Normal", fast: "Fast" }[k]}
              </option>
            ))}
          </Select>
        </Field>
      </Section>
    </>
  );
}
