"use client";

import { Pencil } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { StatusBadge } from "@/components/admin/catalogue/StatusBadge";
import { SortableList } from "@/components/admin/SortableList";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Feedback";
import { Alert, Skeleton } from "@/components/ui/Static";
import { GROUPS } from "@/lib/catalogue/groups";
import { adminJson } from "@/lib/client/adminFetch";

/** One group's categories; the new order is saved with one click after dragging. */
function GroupBlock({ group, rows, canEdit, onSaved }) {
  const toast = useToast();
  const [order, setOrder] = useState(rows);
  const [saving, setSaving] = useState(false);
  const changed = order.map((r) => r.id).join() !== rows.map((r) => r.id).join();

  async function save() {
    setSaving(true);
    const res = await adminJson("/api/admin/categories/reorder", {
      method: "PUT",
      json: { ids: order.map((r) => r.id) },
    });
    setSaving(false);
    if (!res.ok) return toast.error(res.data?.error ?? "Could not save the order.");
    toast.success(`Order saved for ${group.name}.`);
    onSaved();
  }

  return (
    <section aria-labelledby={`grp-${group.key}`} className="flex flex-col gap-3 surface-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span aria-hidden="true" className="size-8 shrink-0 rounded-full ring-4" style={{ background: group.tint, "--tw-ring-color": group.soft }} />
          <div className="min-w-0">
            <h2 id={`grp-${group.key}`} className="font-display text-lg text-primary">
              {group.name} <span className="font-sans text-sm text-muted">({rows.length})</span>
            </h2>
            {group.text ? <p className="truncate text-sm text-muted">{group.text}</p> : null}
          </div>
        </div>
        {changed ? (
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={() => setOrder(rows)}>
              Undo
            </Button>
            <Button size="sm" onClick={save} loading={saving}>
              Save order
            </Button>
          </div>
        ) : null}
      </div>
      {rows.length ? (
        <SortableList
          items={order.map((r) => ({ ...r, label: r.name }))}
          disabled={!canEdit}
          onReorder={(next) => setOrder(next.map((n) => order.find((r) => r.id === n.id)))}
          renderItem={(row) => (
            <div className="flex flex-wrap items-center gap-3" data-testid="category-row">
              {row.thumb ? (
                // eslint-disable-next-line @next/next/no-img-element -- small library thumbnail (Cloudinary URL)
                <img src={row.thumb} alt="" className="size-10 shrink-0 rounded-btn object-cover" loading="lazy" />
              ) : (
                <span aria-hidden="true" className="size-10 shrink-0 rounded-btn bg-surface" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-ink">{row.name}</p>
                <p className="truncate font-data text-[0.75rem] text-muted">/services/{row.slug}</p>
              </div>
              <span className="text-sm text-muted">
                {row.serviceCount === 1 ? "1 service" : `${row.serviceCount} services`}
              </span>
              <StatusBadge status={row.status} />
              <Link
                href={`/admin/categories/${row.id}`}
                className="inline-flex size-9 items-center justify-center rounded-btn bg-card text-ink shadow-[0_0_0_1px_var(--hairline),var(--sh-xs)] transition-[color,box-shadow] hover:text-primary hover:shadow-[0_0_0_1px_color-mix(in_oklab,var(--c-primary)_35%,transparent),var(--sh-sm)]"
                aria-label={`Edit ${row.name}`}
              >
                <Pencil aria-hidden="true" className="size-4" />
              </Link>
            </div>
          )}
        />
      ) : (
        <p className="text-sm text-muted">No categories in this group yet.</p>
      )}
    </section>
  );
}

/** Categories list (Phase 12 todo 03): grouped by group, drag to reorder, counts and status. */
export function CategoriesManager({ canEdit, groups = GROUPS }) {
  const [state, setState] = useState({ rows: null, error: "" });
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let live = true;
    adminJson("/api/admin/categories").then((res) => {
      if (!live) return;
      setState(
        res.ok
          ? { rows: res.data.categories, error: "" }
          : { rows: null, error: res.data?.error ?? "Could not load categories." },
      );
    });
    return () => {
      live = false;
    };
  }, [reload]);

  const byGroup = useMemo(
    () => Object.fromEntries(groups.map((f) => [f.key, (state.rows ?? []).filter((r) => r.group === f.key)])),
    [state.rows, groups],
  );

  if (state.error) return <Alert tone="error">{state.error}</Alert>;
  if (!state.rows) return <Skeleton className="h-96" />;
  return (
    <div className="flex flex-col gap-5">
      {groups.map((f) => (
        <GroupBlock
          key={`${f.key}-${reload}`}
          group={f}
          rows={byGroup[f.key]}
          canEdit={canEdit}
          onSaved={() => setReload((n) => n + 1)}
        />
      ))}
    </div>
  );
}
