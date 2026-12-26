"use client";

import { ExternalLink, Link2Off, Pencil, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { StatusBadge } from "@/components/admin/catalogue/StatusBadge";
import { SortableList } from "@/components/admin/SortableList";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Feedback";
import { Field, Select } from "@/components/ui/Field";
import { Alert, Skeleton } from "@/components/ui/Static";
import { adminJson } from "@/lib/client/adminFetch";

const editLink =
  "inline-flex size-9 items-center justify-center rounded-btn bg-card text-ink shadow-[0_0_0_1px_var(--hairline),var(--sh-xs)] hover:text-primary";

/**
 * Services tab of a category: its own services in order (drag, then Save order), move some to another
 * category, services from other categories also shown here, and a way to add one or create a new one.
 * Changes are saved straight away (they are not part of the category form).
 */
export function CategoryServices({ categoryId, perms, onCountChange }) {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [order, setOrder] = useState([]);
  const [reload, setReload] = useState(0);
  const [busy, setBusy] = useState("");
  const [picked, setPicked] = useState(new Set());
  const [moveTo, setMoveTo] = useState("");
  const [addId, setAddId] = useState("");

  useEffect(() => {
    let live = true;
    adminJson(`/api/admin/categories/${categoryId}/services`).then((r) => {
      if (!live) return;
      if (!r.ok) return setError(r.data?.error ?? "Could not load the services.");
      setData(r.data);
      setOrder(r.data.own);
      setPicked(new Set());
      onCountChange?.(r.data.own.length);
    });
    return () => {
      live = false;
    };
  }, [categoryId, reload, onCountChange]);

  async function act(json, done) {
    setBusy(json.action);
    const r = await adminJson(`/api/admin/categories/${categoryId}/services`, { method: "POST", json });
    setBusy("");
    if (!r.ok) return toast.error(r.data?.error ?? "Could not save.");
    toast.success(done);
    setReload((n) => n + 1);
  }

  if (error) return <Alert tone="error">{error}</Alert>;
  if (!data) return <Skeleton className="h-64" />;
  const changed = order.map((s) => s.id).join() !== data.own.map((s) => s.id).join();
  const canEdit = perms.updateService;

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3 surface-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-h4 text-primary">Services in this category ({data.own.length})</h2>
          <div className="flex flex-wrap gap-2">
            {changed ? (
              <>
                <Button size="sm" variant="ghost" onClick={() => setOrder(data.own)}>
                  Undo
                </Button>
                <Button
                  size="sm"
                  loading={busy === "order"}
                  onClick={() => act({ action: "order", ids: order.map((s) => s.id) }, "Order saved.")}
                >
                  Save order
                </Button>
              </>
            ) : null}
            {perms.createService ? (
              <Button size="sm" variant="secondary" href={`/admin/services/new?category=${categoryId}`}>
                <Plus aria-hidden="true" /> New service here
              </Button>
            ) : null}
          </div>
        </div>
        <p className="text-sm text-muted">
          Drag to set the order on the category page. Tick services to move them to another category.
        </p>
        {order.length ? (
          <SortableList
            items={order.map((s) => ({ ...s, label: s.name }))}
            disabled={!canEdit}
            onReorder={(next) => setOrder(next.map((n) => order.find((s) => s.id === n.id)))}
            renderItem={(s) => (
              <div className="flex flex-wrap items-center gap-3">
                {canEdit ? (
                  <input
                    type="checkbox"
                    aria-label={`Select ${s.name}`}
                    checked={picked.has(s.id)}
                    onChange={(e) =>
                      setPicked((p) => {
                        const n = new Set(p);
                        if (e.target.checked) n.add(s.id);
                        else n.delete(s.id);
                        return n;
                      })
                    }
                    className="size-4 accent-[var(--c-primary)]"
                  />
                ) : null}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink">{s.name}</p>
                  <p className="truncate font-data text-[0.75rem] text-muted">/service/{s.slug}</p>
                </div>
                <StatusBadge status={s.status} />
                <Link href={`/admin/services/${s.id}`} className={editLink} aria-label={`Edit ${s.name}`}>
                  <Pencil aria-hidden="true" className="size-4" />
                </Link>
              </div>
            )}
          />
        ) : (
          <p className="text-sm text-muted">
            No services yet. Create one here or move some from another category.
          </p>
        )}
        {canEdit && picked.size ? (
          <div className="flex flex-wrap items-end gap-3 rounded-card bg-surface p-3">
            <Field label={`Move ${picked.size} selected to`} className="min-w-64 flex-1">
              <Select value={moveTo} onChange={(e) => setMoveTo(e.target.value)}>
                <option value="">Choose a category</option>
                {data.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Button
              disabled={!moveTo}
              loading={busy === "move"}
              onClick={() => act({ action: "move", ids: [...picked], to: moveTo }, "Services moved.")}
            >
              Move
            </Button>
          </div>
        ) : null}
      </section>

      <section className="flex flex-col gap-3 surface-card p-5">
        <h2 className="text-h4 text-primary">Also shown here ({data.linked.length})</h2>
        <p className="text-sm text-muted">
          Services from other categories listed on this page too. Their own page and price stay the same.
        </p>
        {data.linked.length ? (
          <ul className="flex flex-col gap-2">
            {data.linked.map((s) => (
              <li
                key={s.id}
                className="flex flex-wrap items-center gap-3 rounded-card bg-card p-3 shadow-[0_0_0_1px_var(--hairline)]"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink">{s.name}</p>
                  <p className="truncate text-sm text-muted">Home: {s.category.name}</p>
                </div>
                <Link href={`/admin/services/${s.id}`} className={editLink} aria-label={`Edit ${s.name}`}>
                  <ExternalLink aria-hidden="true" className="size-4" />
                </Link>
                {canEdit ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    loading={busy === "unlink"}
                    onClick={() =>
                      act({ action: "unlink", serviceId: s.id }, `${s.name} is no longer shown here.`)
                    }
                  >
                    <Link2Off aria-hidden="true" /> Stop showing here
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">None.</p>
        )}
        {canEdit && data.rest.length ? (
          <div className="flex flex-wrap items-end gap-3">
            <Field label="Also show a service from another category" className="min-w-64 flex-1">
              <Select value={addId} onChange={(e) => setAddId(e.target.value)}>
                <option value="">Choose a service</option>
                {data.rest.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.category.name})
                  </option>
                ))}
              </Select>
            </Field>
            <Button
              variant="secondary"
              disabled={!addId}
              loading={busy === "link"}
              onClick={() => {
                act({ action: "link", serviceId: addId }, "Added to this category.");
                setAddId("");
              }}
            >
              Add
            </Button>
          </div>
        ) : null}
      </section>
    </div>
  );
}
