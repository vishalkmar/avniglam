"use client";

import { useEffect, useState } from "react";

import { FormBuilder, useZodForm } from "@/components/admin/FormBuilder";
import { BlockStyleEditor } from "@/components/admin/style/BlockStyleEditor";
import { ElementStylesContext } from "@/components/admin/style/ElementStyle";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Dialog";
import { Alert } from "@/components/ui/Static";
import { SECTIONS } from "@/lib/sections/registry";
import { cn } from "@/lib/utils";

/** Sections with cards, the card parts they can hide, and whether they are a carousel (phase 6). */
const CARD_SECTIONS = {
  popularServices: { parts: ["category", "price", "duration", "badges", "book"], carousel: true },
  featuredPackages: { parts: ["category", "summary", "price", "details", "book"] },
  categoryGrid: { parts: ["summary"] },
  testimonials: { parts: [] },
};

/**
 * One section's Content and Style. `onLive(values)` (optional) hears every keystroke, e.g. so the visual
 * editor can show a title change on the canvas before it is applied.
 */
export function SectionForm({ section, onApply, onCancel, readOnly, onLive, cancelLabel = "Cancel" }) {
  const def = SECTIONS[section.type];
  const form = useZodForm(def.schema, section.data);
  useEffect(() => {
    onLive?.(form.values);
  }, [form.values, onLive]);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("content");
  const [style, setStyle] = useState(section.data?._style);
  const [els, setEls] = useState(section.data?._el ?? {});
  const elCtx = {
    styles: els,
    set: (path, v) => setEls(({ [path]: _old, ...rest }) => (v ? { ...rest, [path]: v } : rest)),
  };

  function apply() {
    const v = form.validate();
    if (!v.ok) {
      setTab("content");
      setError("Please fix the highlighted fields.");
      return;
    }
    const { _style: _old, _el: _oldEl, ...data } = v.data;
    onApply({
      ...data,
      ...(style ? { _style: style } : {}),
      ...(Object.keys(els).length ? { _el: els } : {}),
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <div role="tablist" aria-label="Edit" className="grid grid-cols-2 gap-1 rounded-pill bg-surface p-1">
        {[
          ["content", "Content"],
          ["style", "Style"],
        ].map(([k, label]) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={cn(
              "rounded-pill py-2 text-sm font-semibold transition-colors",
              tab === k ? "bg-card text-primary shadow-sm" : "text-muted hover:text-ink",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      {error ? <Alert tone="error">{error}</Alert> : null}
      <fieldset disabled={readOnly} className={cn("flex flex-col gap-5", tab !== "content" && "hidden")}>
        <p className="text-sm text-muted">{def.description}</p>
        <ElementStylesContext.Provider value={elCtx}>
          <FormBuilder form={form} fields={def.fields} columns={1} />
        </ElementStylesContext.Provider>
      </fieldset>
      <fieldset disabled={readOnly} className={cn(tab !== "style" && "hidden")}>
        <BlockStyleEditor value={style} onChange={setStyle} cards={CARD_SECTIONS[section.type] ?? null} />
      </fieldset>
      <div className="sticky bottom-0 -mx-5 flex justify-end gap-2 border-t border-line bg-card px-5 py-3">
        <Button variant="ghost" onClick={onCancel}>
          {cancelLabel}
        </Button>
        {!readOnly ? <Button onClick={apply}>Apply changes</Button> : null}
      </div>
    </div>
  );
}

/** Edit one section in a side drawer. "Apply" puts the changes into the page draft (saved with Save draft). */
export function SectionDrawer({ section, onApply, onClose, readOnly }) {
  return (
    <Drawer
      open={Boolean(section)}
      onClose={onClose}
      title={section ? `Edit: ${SECTIONS[section.type].label}` : ""}
      className="w-[min(640px,calc(100%-24px))]"
    >
      {section ? (
        <SectionForm
          key={section.key}
          section={section}
          onApply={onApply}
          onCancel={onClose}
          readOnly={readOnly}
        />
      ) : null}
    </Drawer>
  );
}
