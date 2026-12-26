"use client";

import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { SectionDrawer } from "@/app/admin/(panel)/pages/[id]/SectionDrawer";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { normaliseSection, SECTIONS } from "@/lib/sections/registry";

/* Stable list keys for block objects (a block is replaced, never mutated, when edited). */
const KEYS = new WeakMap();
let nextKey = 0;
function keyOf(item) {
  if (!KEYS.has(item)) KEYS.set(item, `b${nextKey++}`);
  return KEYS.get(item);
}

/**
 * A short list of page blocks edited in place (e.g. a category's own blocks): add from `types`, edit in the
 * same drawer as Pages, move, hide and remove. `value` is [{ type, isVisible, data }]; changes go to onChange.
 */
export function BlockListEditor({
  value,
  onChange,
  types,
  max = 8,
  disabled = false,
  emptyText = "No blocks yet.",
}) {
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const list = value ?? [];
  const move = (i, d) => {
    const next = [...list];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  const summary = (b) =>
    b.data?.title?.replace(/\*/g, "") || b.data?.text?.slice(0, 80) || SECTIONS[b.type].description;

  return (
    <div className="flex flex-col gap-3">
      {list.length ? (
        <ul className="flex flex-col gap-2">
          {list.map((b, i) => (
            <li
              key={keyOf(b)}
              className="flex flex-wrap items-center gap-2 rounded-card bg-card p-3 shadow-[0_0_0_1px_var(--hairline)]"
            >
              <div className="min-w-0 flex-1">
                <p
                  className={b.isVisible ? "font-semibold text-ink" : "font-semibold text-muted line-through"}
                >
                  {SECTIONS[b.type].label}
                </p>
                <p className="truncate text-sm text-muted">{summary(b)}</p>
              </div>
              <Button
                size="icon"
                variant="ghost"
                aria-label={`Edit ${SECTIONS[b.type].label}`}
                onClick={() => setEditing({ ...b, key: keyOf(b), index: i })}
              >
                <Pencil aria-hidden="true" />
              </Button>
              {!disabled ? (
                <>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Move up"
                    disabled={i === 0}
                    onClick={() => move(i, -1)}
                  >
                    <ArrowUp aria-hidden="true" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Move down"
                    disabled={i === list.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    <ArrowDown aria-hidden="true" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={
                      b.isVisible ? `Hide ${SECTIONS[b.type].label}` : `Show ${SECTIONS[b.type].label}`
                    }
                    onClick={() =>
                      onChange(list.map((x, j) => (j === i ? { ...x, isVisible: !x.isVisible } : x)))
                    }
                  >
                    {b.isVisible ? <Eye aria-hidden="true" /> : <EyeOff aria-hidden="true" />}
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Remove ${SECTIONS[b.type].label}`}
                    onClick={() =>
                      window.confirm(`Remove the ${SECTIONS[b.type].label} block?`) &&
                      onChange(list.filter((_, j) => j !== i))
                    }
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">{emptyText}</p>
      )}
      {!disabled && list.length < max ? (
        <div>
          <Button variant="secondary" size="sm" onClick={() => setAdding(true)}>
            <Plus aria-hidden="true" /> Add a block
          </Button>
        </div>
      ) : null}

      <Dialog
        open={adding}
        onClose={() => setAdding(false)}
        title="Add a block"
        description="It is added at the end of this list."
        size="lg"
      >
        <ul className="grid gap-3 sm:grid-cols-2">
          {types.map((type) => (
            <li key={type}>
              <button
                type="button"
                onClick={() => {
                  onChange([...list, { type, isVisible: true, data: normaliseSection(type, null) }]);
                  setAdding(false);
                }}
                className="flex h-full w-full lift flex-col items-start gap-1 surface-card p-4 text-left"
              >
                <span className="font-semibold text-ink">{SECTIONS[type].label}</span>
                <span className="text-sm text-muted">{SECTIONS[type].description}</span>
              </button>
            </li>
          ))}
        </ul>
      </Dialog>

      <SectionDrawer
        section={editing}
        readOnly={disabled}
        onClose={() => setEditing(null)}
        onApply={(data) => {
          onChange(list.map((x, j) => (j === editing.index ? { ...x, data } : x)));
          setEditing(null);
        }}
      />
    </div>
  );
}
