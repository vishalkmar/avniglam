"use client";

import { Check, Gift, Pencil, Plus, Star, X } from "lucide-react";
import { useState } from "react";

import { StatusBadge } from "@/components/admin/catalogue/StatusBadge";
import { DataTable } from "@/components/admin/DataTable";
import { PageHeader } from "@/components/admin/EmptyState";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Feedback";
import { GROUPS } from "@/lib/catalogue/groups";
import { adminJson } from "@/lib/client/adminFetch";
import { formatRupees } from "@/lib/format";

/** A price or duration edited in the table: click, type, Enter (Esc cancels). Saved through the full checks. */
function QuickCell({ row, field, display, perms, onSaved }) {
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  if (!perms.update) return display;
  async function save() {
    setBusy(true);
    const res = await adminJson(`/api/admin/services/${row.id}`, {
      method: "PATCH",
      json: { [field]: field === "priceFrom" ? (value.trim() === "" ? null : value) : value.trim() },
    });
    setBusy(false);
    if (!res.ok) return toast.error(res.data?.error ?? "Could not save.");
    toast.success(`${row.name}: saved.`);
    setEditing(false);
    onSaved();
  }
  if (!editing)
    return (
      <button
        type="button"
        className="group inline-flex items-center gap-1.5 rounded-btn px-1.5 py-1 hover:bg-surface"
        aria-label={`Change ${field === "priceFrom" ? "price" : "duration"} of ${row.name}`}
        onClick={() => {
          setValue(field === "priceFrom" ? (row.priceFrom ?? "").toString() : (row.duration ?? ""));
          setEditing(true);
        }}
      >
        {display}
        <Pencil aria-hidden="true" className="size-3.5 text-muted opacity-0 group-hover:opacity-100" />
      </button>
    );
  return (
    <span className="inline-flex items-center gap-1">
      <input
        autoFocus
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") save();
          if (e.key === "Escape") setEditing(false);
        }}
        inputMode={field === "priceFrom" ? "numeric" : "text"}
        aria-label={field === "priceFrom" ? "Starting price in rupees" : "Duration"}
        className="h-8 w-24 rounded-btn bg-card px-2 text-sm shadow-[0_0_0_1px_var(--hairline)]"
      />
      <Button size="icon" variant="ghost" aria-label="Save" loading={busy} onClick={save}>
        <Check aria-hidden="true" />
      </Button>
      <Button size="icon" variant="ghost" aria-label="Cancel" onClick={() => setEditing(false)}>
        <X aria-hidden="true" />
      </Button>
    </span>
  );
}

const when = (d) => new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(d));

/** Services list: search by name, filter by group, category, status, popular and package. */
export function ServicesManager({ categories, perms }) {
  const toast = useToast();
  const [reload, setReload] = useState(0);
  const [picked, setPicked] = useState(new Set());
  const [busy, setBusy] = useState("");
  const refresh = () => setReload((n) => n + 1);
  const toggle = (id, on) =>
    setPicked((p) => {
      const n = new Set(p);
      if (on) n.add(id);
      else n.delete(id);
      return n;
    });

  async function bulk(action, label) {
    if (
      action === "delete" &&
      !window.confirm(
        `Delete ${picked.size} service(s)? They go to the Trash and their pages lead to their category.`,
      )
    )
      return;
    setBusy(action);
    const res = await adminJson("/api/admin/services/bulk", {
      method: "POST",
      json: { ids: [...picked], action },
    });
    setBusy("");
    if (!res.ok) return toast.error(res.data?.error ?? "Could not do that.");
    toast.success(`${res.data.count} service(s) ${label}.`);
    setPicked(new Set());
    refresh();
  }

  const columns = [
    {
      key: "pick",
      label: "Select",
      render: (s) => (
        <input
          type="checkbox"
          aria-label={`Select ${s.name}`}
          checked={picked.has(s.id)}
          onChange={(e) => toggle(s.id, e.target.checked)}
          className="size-4 accent-[var(--c-primary)]"
        />
      ),
    },
    {
      key: "name",
      label: "Service",
      sortable: true,
      render: (s) => (
        <span className="flex flex-col">
          <span className="flex items-center gap-1.5 font-semibold text-ink">
            {s.name}
            {s.featured ? <Star aria-label="Popular" className="size-3.5 fill-accent text-accent" /> : null}
            {s.isPackage ? <Gift aria-label="Package" className="size-3.5 text-accent-text" /> : null}
          </span>
          <span className="text-[0.75rem] text-muted">/service/{s.slug}</span>
        </span>
      ),
    },
    { key: "category", label: "Category", render: (s) => s.category.name },
    {
      key: "priceFrom",
      label: "From",
      sortable: true,
      render: (s) => (
        <QuickCell
          row={s}
          field="priceFrom"
          perms={perms}
          onSaved={refresh}
          display={
            <span className="tabular-nums">{s.priceFrom != null ? formatRupees(s.priceFrom) : "—"}</span>
          }
        />
      ),
    },
    {
      key: "duration",
      label: "Duration",
      render: (s) => (
        <QuickCell
          row={s}
          field="duration"
          perms={perms}
          onSaved={refresh}
          display={<span className="text-muted">{s.duration ?? "—"}</span>}
        />
      ),
    },
    { key: "status", label: "Status", sortable: true, render: (s) => <StatusBadge status={s.status} /> },
    {
      key: "updatedAt",
      label: "Updated",
      sortable: true,
      render: (s) => <span className="text-muted">{when(s.updatedAt)}</span>,
    },
  ];

  return (
    <>
      <PageHeader
        title="Services"
        description="Every bookable service. Drafts and archived services are not shown on the website. Prices are shown as “Starting from”."
        actions={
          perms.create ? (
            <Button href="/admin/services/new" size="sm">
              <Plus aria-hidden="true" /> New service
            </Button>
          ) : null
        }
      />
      {picked.size ? (
        <div
          className="sticky top-2 z-20 mb-3 flex flex-wrap items-center gap-2 rounded-card bg-card p-3 shadow-[0_0_0_1px_var(--hairline),var(--sh-md)]"
          role="region"
          aria-label="Bulk actions"
        >
          <span className="mr-2 text-sm font-semibold text-ink">{picked.size} selected</span>
          {perms.publish ? (
            <>
              <Button size="sm" loading={busy === "publish"} onClick={() => bulk("publish", "published")}>
                Publish
              </Button>
              <Button
                size="sm"
                variant="secondary"
                loading={busy === "draft"}
                onClick={() => bulk("draft", "moved to draft")}
              >
                Back to draft
              </Button>
            </>
          ) : null}
          {perms.update ? (
            <>
              <Button
                size="sm"
                variant="secondary"
                loading={busy === "popular"}
                onClick={() => bulk("popular", "marked popular")}
              >
                <Star aria-hidden="true" /> Mark popular
              </Button>
              <Button
                size="sm"
                variant="secondary"
                loading={busy === "notPopular"}
                onClick={() => bulk("notPopular", "no longer popular")}
              >
                Not popular
              </Button>
            </>
          ) : null}
          {perms.delete ? (
            <Button
              size="sm"
              variant="ghost"
              className="text-error"
              loading={busy === "delete"}
              onClick={() => bulk("delete", "deleted")}
            >
              Delete
            </Button>
          ) : null}
          <Button size="sm" variant="ghost" className="ml-auto" onClick={() => setPicked(new Set())}>
            Clear selection
          </Button>
        </div>
      ) : null}
      <DataTable
        endpoint="/api/admin/services"
        reloadKey={reload}
        linkKey="name"
        caption="Services"
        columns={columns}
        searchPlaceholder="Search name, slug or description"
        defaultSort={{ sort: "updatedAt", dir: "desc" }}
        rowHref={(s) => `/admin/services/${s.id}`}
        filters={[
          { key: "group", label: "Groups", options: GROUPS.map((g) => ({ value: g.key, label: g.name })) },
          {
            key: "category",
            label: "Categories",
            options: categories.map((c) => ({ value: c.id, label: c.name })),
          },
          {
            key: "status",
            label: "Statuses",
            options: [
              { value: "PUBLISHED", label: "Published" },
              { value: "DRAFT", label: "Draft" },
              { value: "ARCHIVED", label: "Archived" },
            ],
          },
          {
            key: "featured",
            label: "Popular or not",
            options: [
              { value: "yes", label: "Popular" },
              { value: "no", label: "Not popular" },
            ],
          },
          {
            key: "package",
            label: "Packages",
            options: [
              { value: "yes", label: "Packages only" },
              { value: "no", label: "Single services" },
            ],
          },
        ]}
        empty={{ title: "No services match", text: "Try a different search or clear the filters." }}
      />
    </>
  );
}
