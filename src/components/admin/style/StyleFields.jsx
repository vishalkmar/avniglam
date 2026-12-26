"use client";

import { RotateCcw } from "lucide-react";
import { useId } from "react";

import { MediaPicker } from "@/components/admin/media/MediaPicker";
import { contrastGrade } from "@/lib/style/contrast";
import { HEX } from "@/lib/style/schema";
import { cn } from "@/lib/utils";

/**
 * Style controls shared by every editor (docs/cms/03-Design.md §4). Each control edits one optional value:
 * `undefined` means "use the level above" (theme, page or section) and the reset button returns to it.
 */

function Label({ id, label, onReset, set }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <label htmlFor={id} className="text-label text-ink">
        {label}
      </label>
      {set && onReset ? (
        <button type="button" onClick={onReset} className="inline-flex items-center gap-1 text-[0.75rem] text-muted hover:text-primary">
          <RotateCcw aria-hidden="true" className="size-3" /> Reset
        </button>
      ) : null}
    </div>
  );
}

/** Theme colours first (swatches), then any colour. `against` shows a WCAG contrast badge. */
export function ColorField({ label, value, onChange, swatches = [], against, large = false }) {
  const id = useId();
  const valid = typeof value === "string" && HEX.test(value);
  const grade = valid && against && HEX.test(against) ? contrastGrade(value, against, { large }) : null;
  return (
    <div className="flex flex-col gap-2">
      <Label id={id} label={label} set={value !== undefined} onReset={() => onChange(undefined)} />
      <div className="flex flex-wrap items-center gap-2">
        {swatches.map((s) => (
          <button
            key={s.value}
            type="button"
            title={s.label}
            aria-label={`${s.label} ${s.value}`}
            aria-pressed={value?.toLowerCase() === s.value.toLowerCase()}
            onClick={() => onChange(s.value)}
            className="size-7 rounded-full shadow-[0_0_0_1px_var(--hairline)] aria-pressed:ring-2 aria-pressed:ring-primary aria-pressed:ring-offset-2"
            style={{ background: s.value }}
          />
        ))}
        <span className="relative inline-flex h-9 items-center gap-2 rounded-btn bg-card pr-2 pl-1 shadow-[0_0_0_1px_var(--hairline)]">
          <input
            type="color"
            aria-label={`${label}: pick any colour`}
            value={valid ? value : "#ffffff"}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className="size-7 cursor-pointer rounded-full border-0 bg-transparent p-0"
          />
          <input
            id={id}
            value={value ?? ""}
            placeholder="Theme"
            maxLength={7}
            onChange={(e) => {
              const v = e.target.value.trim();
              onChange(v === "" ? undefined : v.startsWith("#") ? v : `#${v}`);
            }}
            className={cn("w-20 bg-transparent font-data text-[0.8125rem] uppercase outline-none", value && !valid && "text-error")}
          />
        </span>
        {grade ? (
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[0.7rem] font-semibold",
              grade === "fail" ? "bg-[color-mix(in_oklab,var(--c-error)_14%,white)] text-error" : "bg-[color-mix(in_oklab,var(--c-success)_14%,white)] text-success",
            )}
            title="Contrast with the background (WCAG)"
          >
            {grade === "fail" ? "Hard to read" : grade}
          </span>
        ) : null}
      </div>
    </div>
  );
}

/** A row of steps (spacing, radius, shadow, width, case…). */
export function StepField({ label, value, onChange, steps, labels = {} }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <Label id={id} label={label} set={value !== undefined} onReset={() => onChange(undefined)} />
      <div id={id} role="radiogroup" aria-label={label} className="flex flex-wrap gap-1 rounded-btn bg-surface p-1">
        {steps.map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={value === s}
            onClick={() => onChange(s)}
            className={cn(
              "min-w-9 flex-1 rounded-[calc(var(--r-btn)-4px)] px-2 py-1.5 text-[0.8125rem] transition-colors",
              value === s ? "bg-card font-semibold text-primary shadow-sm" : "text-muted hover:text-ink",
            )}
          >
            {labels[s] ?? s}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Font size on the type scale, with an optional separate phone size. */
export function SizeField({ label, value, mobile, onChange, onMobileChange, steps }) {
  const id = useId();
  const i = value ? steps.indexOf(value) : -1;
  return (
    <div className="flex flex-col gap-2">
      <Label id={id} label={label} set={value !== undefined} onReset={() => onChange(undefined)} />
      <div className="flex items-center gap-3">
        <input
          id={id}
          type="range"
          min={0}
          max={steps.length - 1}
          value={i < 0 ? Math.floor(steps.length / 2) : i}
          onChange={(e) => onChange(steps[Number(e.target.value)])}
          className="flex-1 accent-[var(--c-primary)]"
        />
        <span className="w-12 text-right font-data text-[0.8125rem] text-muted">{value ?? "theme"}</span>
      </div>
      {onMobileChange ? (
        <label className="flex items-center gap-2 text-[0.8125rem] text-muted">
          On phones
          <select
            value={mobile ?? ""}
            onChange={(e) => onMobileChange(e.target.value || undefined)}
            className="rounded-btn bg-surface px-2 py-1 text-ink outline-none"
          >
            <option value="">same</option>
            {steps.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      ) : null}
    </div>
  );
}

/** Background: colour, gradient or photo with an overlay, plus an optional pattern. */
export function BackgroundField({ value = {}, onChange, swatches = [] }) {
  const set = (patch) => {
    const next = { ...value, ...patch };
    for (const k of Object.keys(next)) if (next[k] === undefined) delete next[k];
    onChange(Object.keys(next).length ? next : undefined);
  };
  const mode = value.imageId ? "photo" : value.gradient ? "gradient" : "color";
  return (
    <div className="flex flex-col gap-4">
      <StepField
        label="Background"
        value={mode}
        steps={["color", "gradient", "photo"]}
        labels={{ color: "Colour", gradient: "Gradient", photo: "Photo" }}
        onChange={(m) =>
          set(
            m === "color"
              ? { gradient: undefined, imageId: undefined, overlay: undefined }
              : m === "gradient"
                ? { imageId: undefined, overlay: undefined, gradient: value.gradient ?? { from: swatches[0]?.value ?? "#8C1846", to: swatches[1]?.value ?? "#3A0D1F", angle: 135 } }
                : { gradient: undefined },
          )
        }
      />
      {mode === "color" ? <ColorField label="Colour" value={value.color} onChange={(color) => set({ color })} swatches={swatches} /> : null}
      {mode === "gradient" && value.gradient ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <ColorField label="From" value={value.gradient.from} onChange={(from) => from && set({ gradient: { ...value.gradient, from } })} swatches={swatches} />
          <ColorField label="To" value={value.gradient.to} onChange={(to) => to && set({ gradient: { ...value.gradient, to } })} swatches={swatches} />
          <label className="flex flex-col gap-1 text-label sm:col-span-2">
            Angle {value.gradient.angle}°
            <input type="range" min={0} max={360} value={value.gradient.angle} onChange={(e) => set({ gradient: { ...value.gradient, angle: Number(e.target.value) } })} className="accent-[var(--c-primary)]" />
          </label>
        </div>
      ) : null}
      {mode === "photo" ? (
        <>
          <MediaPicker label="Photo" value={value.imageId ?? null} onChange={(imageId) => set({ imageId: imageId ?? undefined })} folder="backgrounds" />
          <ColorField label="Overlay colour" value={value.overlay?.color} onChange={(color) => set({ overlay: color ? { color, opacity: value.overlay?.opacity ?? 40 } : undefined })} swatches={swatches} />
          {value.overlay ? (
            <label className="flex flex-col gap-1 text-label">
              Overlay strength {value.overlay.opacity}%
              <input type="range" min={0} max={100} value={value.overlay.opacity} onChange={(e) => set({ overlay: { ...value.overlay, opacity: Number(e.target.value) } })} className="accent-[var(--c-primary)]" />
            </label>
          ) : null}
        </>
      ) : null}
      <StepField label="Pattern" value={value.pattern} steps={["none", "dots", "lines"]} onChange={(pattern) => set({ pattern })} />
    </div>
  );
}
