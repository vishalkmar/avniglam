"use client";

import { Checkbox, Field, Input } from "@/components/ui/Field";
import { CARD_PARTS, RADII, RATIOS, SHADOWS, SPACING } from "@/lib/style/schema";

import { ColorField, StepField } from "./StyleFields";

const PART_LABELS = { summary: "Short text", duration: "Duration", price: "Price", badges: "Badges (Popular, Package)", details: "View details link", book: "Book button", category: "Category name" };

/**
 * Card style of one section (docs/cms phase 6): look, photo, hover, cards per row, visible parts,
 * button words and, for carousels, autoplay. Edits style.card and style.carousel.
 */
export function CardStyleEditor({ card = {}, carousel, onCard, onCarousel, swatches, parts = CARD_PARTS }) {
  const set = (patch) => {
    const next = { ...card, ...patch };
    for (const k of Object.keys(next)) if (next[k] === undefined) delete next[k];
    onCard(Object.keys(next).length ? next : undefined);
  };
  const cols = card.columns ?? {};
  const setCols = (k, v) => set({ columns: Object.fromEntries(Object.entries({ ...cols, [k]: v }).filter(([, x]) => x)) });
  const show = card.show ?? {};
  const labels = card.labels ?? {};
  const setLabel = (k, v) => {
    const next = { ...labels, [k]: v || undefined };
    set({ labels: Object.values(next).some(Boolean) ? next : undefined });
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <ColorField label="Card background" value={card.background} onChange={(background) => set({ background })} swatches={swatches} />
        <ColorField label="Card text" value={card.textColor} onChange={(textColor) => set({ textColor })} swatches={swatches} against={card.background} />
      </div>
      <StepField label="Corners" value={card.radius} steps={RADII} labels={{ none: "Square", sm: "S", md: "M", lg: "L", xl: "XL", full: "Round" }} onChange={(radius) => set({ radius })} />
      <StepField label="Shadow" value={card.shadow} steps={SHADOWS} labels={{ none: "None", sm: "Soft", md: "Medium", lg: "Strong" }} onChange={(shadow) => set({ shadow })} />
      <StepField label="Inner padding" value={card.padding} steps={SPACING.slice(0, 4)} labels={{ none: "None", xs: "Small", sm: "Medium", md: "Large" }} onChange={(padding) => set({ padding })} />
      <StepField label="Photo shape" value={card.imageRatio} steps={RATIOS} labels={{ "1:1": "Square", "4:3": "4:3", "3:4": "Tall 3:4", "4:5": "4:5", "16:9": "Wide", "3:2": "3:2" }} onChange={(imageRatio) => set({ imageRatio })} />
      <StepField label="On hover" value={card.hover} steps={["lift", "zoom", "none"]} labels={{ lift: "Lift card", zoom: "Zoom photo", none: "Nothing" }} onChange={(hover) => set({ hover })} />

      <fieldset className="grid gap-3 rounded-card bg-surface p-4 sm:grid-cols-3">
        <legend className="px-1 text-label text-ink">Cards per row</legend>
        {[
          ["mobile", "Phone", 1, 2],
          ["tablet", "Tablet", 1, 4],
          ["desktop", "Desktop", 1, 6],
        ].map(([k, label, min, max]) => (
          <Field key={k} label={`${label}: ${cols[k] ?? "auto"}`}>
            <input type="range" min={0} max={max} value={cols[k] ?? 0} onChange={(e) => setCols(k, Math.max(min, Number(e.target.value)) || undefined)} className="accent-[var(--c-primary)]" />
          </Field>
        ))}
      </fieldset>

      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="mb-1 text-label text-ink">Show on each card</legend>
        {parts.map((p) => (
          <Checkbox key={p} label={PART_LABELS[p]} checked={show[p] !== false} onChange={(e) => set({ show: Object.fromEntries(Object.entries({ ...show, [p]: e.target.checked ? undefined : false }).filter(([, v]) => v === false)) })} />
        ))}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Book button text" hint="Empty: the standard text">
          <Input value={labels.book ?? ""} maxLength={30} onChange={(e) => setLabel("book", e.target.value)} />
        </Field>
        <Field label="Details link text" hint="Empty: the standard text">
          <Input value={labels.details ?? ""} maxLength={30} onChange={(e) => setLabel("details", e.target.value)} />
        </Field>
      </div>

      {onCarousel ? (
        <fieldset className="grid gap-3 rounded-card bg-surface p-4 sm:grid-cols-2">
          <legend className="px-1 text-label text-ink">Carousel</legend>
          <Checkbox label="Moves by itself (pauses under the mouse)" checked={carousel?.auto !== false} onChange={(e) => onCarousel({ ...carousel, auto: e.target.checked ? undefined : false })} />
          <Checkbox label="Show arrows" checked={carousel?.arrows !== false} onChange={(e) => onCarousel({ ...carousel, arrows: e.target.checked ? undefined : false })} />
          <StepField label="Speed" value={carousel?.speed} steps={["slow", "normal", "fast"]} labels={{ slow: "Slow", normal: "Normal", fast: "Fast" }} onChange={(speed) => onCarousel({ ...carousel, speed })} />
        </fieldset>
      ) : null}
    </div>
  );
}
