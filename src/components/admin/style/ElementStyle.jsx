"use client";

import { Type } from "lucide-react";
import { createContext, useContext, useState } from "react";

import { Checkbox, Field } from "@/components/ui/Field";
import { cn } from "@/lib/utils";

import { useThemeSwatches } from "./BlockStyleEditor";
import { ColorField, StepField } from "./StyleFields";

/**
 * Per-element styles in a section form (docs/cms phase 5). The section editor provides the map
 * (data._el, keyed by field path); every text field shows an "Aa" button that opens these controls.
 */
export const ElementStylesContext = createContext(null);

function clean(t) {
  const out = Object.fromEntries(Object.entries(t).filter(([, v]) => v !== undefined && v !== false));
  return Object.keys(out).length ? out : undefined;
}

function Controls({ value = {}, onChange, isButton }) {
  const swatches = useThemeSwatches();
  const set = (patch) => onChange(clean({ ...value, ...patch }));
  const sized = value.desktop !== undefined;
  return (
    <div className="grid gap-4 rounded-card bg-surface p-4 sm:grid-cols-2">
      <Checkbox label="Own size" checked={sized} onChange={(e) => set({ desktop: e.target.checked ? 24 : undefined, mobile: undefined })} />
      <Checkbox label="Hide this on the website" checked={Boolean(value.hidden)} onChange={(e) => set({ hidden: e.target.checked || undefined })} />
      {sized ? (
        <>
          <Field label={`Desktop: ${value.desktop}px`}>
            <input type="range" min={10} max={120} value={value.desktop} onChange={(e) => set({ desktop: Number(e.target.value) })} className="accent-[var(--c-primary)]" />
          </Field>
          <Field label={`Phone: ${value.mobile ?? value.desktop}px`}>
            <input type="range" min={10} max={120} value={value.mobile ?? value.desktop} onChange={(e) => set({ mobile: Number(e.target.value) })} className="accent-[var(--c-primary)]" />
          </Field>
        </>
      ) : null}
      <ColorField label={isButton ? "Text colour" : "Colour"} value={value.color} onChange={(color) => set({ color })} swatches={swatches} against={value.background} />
      {isButton ? <ColorField label="Button colour" value={value.background} onChange={(background) => set({ background })} swatches={swatches} /> : null}
      <StepField label="Weight" value={value.weight} steps={[300, 400, 500, 600, 700]} labels={{ 300: "Light", 400: "Normal", 500: "Medium", 600: "Semi", 700: "Bold" }} onChange={(weight) => set({ weight })} />
      <StepField label="Letters" value={value.case} steps={["none", "upper", "capitalize"]} labels={{ none: "As typed", upper: "CAPS", capitalize: "Title Case" }} onChange={(c) => set({ case: c })} />
      <StepField label="Font" value={value.font} steps={["display", "body", "script"]} labels={{ display: "Heading", body: "Body", script: "Script" }} onChange={(font) => set({ font })} />
      <StepField label="Letter spacing" value={value.tracking} steps={["tighter", "normal", "wide", "wider", "widest"]} labels={{ tighter: "Tight", normal: "Normal", wide: "Wide", wider: "Wider", widest: "Widest" }} onChange={(tracking) => set({ tracking })} />
      {isButton ? null : <StepField label="Align" value={value.align} steps={["left", "center", "right"]} labels={{ left: "Left", center: "Centre", right: "Right" }} onChange={(align) => set({ align })} />}
      <Checkbox label="Italic" checked={Boolean(value.italic)} onChange={(e) => set({ italic: e.target.checked || undefined })} />
    </div>
  );
}

/** Wraps a text field: the field itself plus an "Aa" toggle that opens its element style. */
export function StylableField({ path, children, isButton = false }) {
  const ctx = useContext(ElementStylesContext);
  const [open, setOpen] = useState(false);
  if (!ctx) return children;
  const value = ctx.styles?.[path];
  const styled = Boolean(value);
  return (
    <div className="flex flex-col gap-2">
      <div className="admin-stylable-label relative">
        {children}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label={`Style of this ${isButton ? "button" : "text"}`}
          title="Size, colour and look of this text"
          className={cn(
            "absolute top-0 right-0 inline-flex h-6 items-center gap-1 rounded-full px-2 text-[0.72rem] font-semibold transition-colors",
            styled ? "bg-primary text-primary-ink" : "bg-surface text-muted hover:text-primary",
          )}
        >
          <Type aria-hidden="true" className="size-3" /> Aa{styled ? " ·" : ""}
        </button>
      </div>
      {open ? <Controls value={value} onChange={(v) => ctx.set(path, v)} isButton={isButton} /> : null}
    </div>
  );
}
