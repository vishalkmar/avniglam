"use client";

import { ArrowDown, ArrowUp, Plus, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/Button";
import { adminJson } from "@/lib/client/adminFetch";

let cache = null;
/** Every published service (name, slug, category, package flag), loaded once per admin page view. */
function loadServices() {
  cache ??= Promise.all(
    [1, 2, 3].map((page) => adminJson(`/api/admin/services?status=PUBLISHED&pageSize=100&page=${page}&sort=name`).then((r) => (r.ok ? r.data.rows : []))),
  ).then((pages) => [...new Map(pages.flat().map((s) => [s.slug, s])).values()]);
  return cache;
}

/**
 * Choose services by hand, in order (home page sections, phase 9). Stores slugs.
 * @param {{ value: string[], onChange: (slugs: string[]) => void, max?: number, onlyPackages?: boolean, label: string, hint?: string }} props
 */
export function ServicePicker({ value = [], onChange, max = 12, onlyPackages = false, label, hint }) {
  const [all, setAll] = useState(null);
  const [q, setQ] = useState("");
  useEffect(() => {
    loadServices().then(setAll);
  }, []);
  const bySlug = useMemo(() => new Map((all ?? []).map((s) => [s.slug, s])), [all]);
  const matches = useMemo(() => {
    const words = q.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    if (!all || q.trim().length < 2) return [];
    return all
      .filter((s) => (!onlyPackages || s.isPackage) && !value.includes(s.slug))
      .filter((s) => words.every((w) => `${s.name} ${s.category?.name}`.toLowerCase().includes(w)))
      .slice(0, 8);
  }, [all, q, value, onlyPackages]);
  const move = (i, d) => {
    const next = [...value];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };

  return (
    <fieldset className="flex flex-col gap-3 surface-card p-4">
      <legend className="px-1 text-label text-ink">{label}</legend>
      {hint ? <p className="-mt-1 text-[0.8125rem] text-muted">{hint}</p> : null}
      {value.length ? (
        <ol className="flex flex-col gap-2">
          {value.map((slug, i) => {
            const s = bySlug.get(slug);
            return (
              <li key={slug} className="flex items-center gap-2 rounded-btn bg-surface px-3 py-2 text-sm">
                <span className="w-5 text-muted tabular-nums">{i + 1}.</span>
                <span className="min-w-0 flex-1 truncate">
                  <span className="font-semibold">{s?.name ?? slug}</span>
                  {s ? <span className="text-muted"> · {s.category?.name}</span> : <span className="text-error"> · not published</span>}
                </span>
                <Button size="icon" variant="ghost" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
                  <ArrowUp aria-hidden="true" />
                </Button>
                <Button size="icon" variant="ghost" aria-label="Move down" disabled={i === value.length - 1} onClick={() => move(i, 1)}>
                  <ArrowDown aria-hidden="true" />
                </Button>
                <Button size="icon" variant="ghost" aria-label={`Remove ${s?.name ?? slug}`} onClick={() => onChange(value.filter((x) => x !== slug))}>
                  <X aria-hidden="true" />
                </Button>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="text-sm text-muted">None chosen yet.</p>
      )}
      {value.length < max ? (
        <div className="relative">
          <label className="flex h-11 items-center gap-2 rounded-btn bg-card px-3 shadow-[0_0_0_1px_var(--hairline)]">
            <Search aria-hidden="true" className="size-4 text-muted" />
            <span className="sr-only">Find a service to add</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={all ? "Type to find a service, e.g. gold facial" : "Loading services…"} className="h-full w-full bg-transparent text-sm outline-none" />
          </label>
          {matches.length ? (
            <ul className="absolute inset-x-0 top-full z-10 mt-1 overflow-hidden rounded-btn bg-card shadow-lg ring-1 ring-hairline">
              {matches.map((s) => (
                <li key={s.slug}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange([...value, s.slug]);
                      setQ("");
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-blush"
                  >
                    <Plus aria-hidden="true" className="size-4 text-primary" />
                    <span className="font-medium">{s.name}</span>
                    <span className="text-muted">· {s.category?.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </fieldset>
  );
}
