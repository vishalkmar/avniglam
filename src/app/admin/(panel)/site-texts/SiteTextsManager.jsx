"use client";

import { RotateCcw, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Feedback";
import { Input, Textarea } from "@/components/ui/Field";
import { Alert, Skeleton } from "@/components/ui/Static";
import { adminJson } from "@/lib/client/adminFetch";
import { placeholdersOf } from "@/lib/texts/defaults";
import { cn } from "@/lib/utils";

function TextRow({ item, canEdit, onSaved }) {
  const toast = useToast();
  const [draft, setDraft] = useState(item.value ?? item.default);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const current = item.value ?? item.default;
  const changed = draft.trim() !== current;
  const custom = item.value !== null;
  const vars = placeholdersOf(item.default);

  async function save(value) {
    setBusy(true);
    setError("");
    const r = await adminJson("/api/admin/site-texts", { method: "PUT", json: { key: item.key, value } });
    setBusy(false);
    if (!r.ok) return setError(r.data?.fields?.value ?? r.data?.error ?? "Could not save.");
    onSaved(item.key, r.data.value);
    setDraft(r.data.value ?? item.default);
    toast.success(value === "" ? "Back to the original text." : "Saved. The website shows it now.");
  }

  const long = item.max > 120;
  const Box = long ? Textarea : Input;
  return (
    <li className="flex flex-col gap-2 px-5 py-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={`t-${item.key}`} className="text-sm font-semibold text-ink">
          {item.label}
        </label>
        {custom ? <span className="rounded-full bg-blush px-2 py-0.5 text-[0.72rem] font-semibold text-primary">Changed</span> : null}
      </div>
      <Box
        id={`t-${item.key}`}
        value={draft}
        maxLength={item.max}
        rows={long ? 2 : undefined}
        disabled={!canEdit || busy}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !long && changed) save(draft.trim());
        }}
      />
      {vars.length ? <p className="text-[0.78rem] text-muted">Keep {vars.join(", ")}: the website fills it in.</p> : null}
      {custom ? <p className="text-[0.78rem] text-muted">Original: {item.default}</p> : null}
      {error ? <p className="text-[0.8125rem] text-error">{error}</p> : null}
      {canEdit && (changed || custom) ? (
        <div className="flex gap-2">
          {changed ? (
            <Button size="sm" onClick={() => save(draft.trim())} loading={busy}>
              Save
            </Button>
          ) : null}
          {custom ? (
            <Button size="sm" variant="ghost" onClick={() => save("")} disabled={busy}>
              <RotateCcw aria-hidden="true" /> Use the original
            </Button>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

/** Admin > Site texts: search, groups, one row per text with save and reset. */
export function SiteTextsManager({ canEdit }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("");

  useEffect(() => {
    adminJson("/api/admin/site-texts").then((r) => (r.ok ? setData(r.data) : setError(r.data?.error ?? "Could not load the texts.")));
  }, []);

  const shown = useMemo(() => {
    if (!data) return [];
    const t = q.trim().toLowerCase();
    return data.texts.filter((x) => (!group || x.group === group) && (!t || `${x.label} ${x.default} ${x.value ?? ""}`.toLowerCase().includes(t)));
  }, [data, q, group]);

  if (error) return <Alert tone="error">{error}</Alert>;
  if (!data) return <Skeleton className="h-96" />;

  const saved = (key, value) => setData((d) => ({ ...d, texts: d.texts.map((x) => (x.key === key ? { ...x, value } : x)) }));
  const changedCount = data.texts.filter((x) => x.value !== null).length;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 surface-card p-4 md:flex-row md:items-center">
        <label className="flex h-11 flex-1 items-center gap-2 rounded-btn bg-surface px-3">
          <Search aria-hidden="true" className="size-4 text-muted" />
          <span className="sr-only">Search texts</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search, e.g. book, price, WhatsApp" className="h-full w-full bg-transparent text-sm outline-none" />
        </label>
        <p className="text-sm text-muted">
          {data.texts.length} texts · {changedCount} changed
        </p>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Groups">
        {[{ key: "", label: "All" }, ...data.groups].map((g) => (
          <button
            key={g.key}
            type="button"
            aria-pressed={group === g.key}
            onClick={() => setGroup(g.key)}
            className={cn("rounded-full px-3.5 py-1.5 text-sm transition-colors", group === g.key ? "bg-primary text-primary-ink" : "bg-card text-ink shadow-[0_0_0_1px_var(--hairline)] hover:bg-blush")}
          >
            {g.label}
          </button>
        ))}
      </div>
      {data.groups
        .filter((g) => shown.some((x) => x.group === g.key))
        .map((g) => (
          <section key={g.key} className="surface-card">
            <h2 className="border-b border-line px-5 py-3.5 text-h4 text-primary">{g.label}</h2>
            <ul className="divide-y divide-line">
              {shown
                .filter((x) => x.group === g.key)
                .map((item) => (
                  <TextRow key={item.key} item={item} canEdit={canEdit} onSaved={saved} />
                ))}
            </ul>
          </section>
        ))}
      {!shown.length ? <p className="text-center text-sm text-muted">No text matches “{q}”.</p> : null}
    </div>
  );
}
