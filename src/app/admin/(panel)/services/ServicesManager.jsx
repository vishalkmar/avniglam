"use client";

import { Gift, Plus, Star } from "lucide-react";

import { StatusBadge } from "@/components/admin/catalogue/StatusBadge";
import { DataTable } from "@/components/admin/DataTable";
import { PageHeader } from "@/components/admin/EmptyState";
import { Button } from "@/components/ui/Button";
import { GROUPS } from "@/lib/catalogue/groups";
import { formatRupees } from "@/lib/format";

const when = (d) => new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(d));

/** Services list: search by name, filter by group, category, status, popular and package. */
export function ServicesManager({ categories, perms }) {
  const columns = [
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
      render: (s) => <span className="tabular-nums">{s.priceFrom != null ? formatRupees(s.priceFrom) : "—"}</span>,
    },
    { key: "duration", label: "Duration", render: (s) => <span className="text-muted">{s.duration ?? "—"}</span> },
    { key: "status", label: "Status", sortable: true, render: (s) => <StatusBadge status={s.status} /> },
    { key: "updatedAt", label: "Updated", sortable: true, render: (s) => <span className="text-muted">{when(s.updatedAt)}</span> },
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
      <DataTable
        endpoint="/api/admin/services"
        caption="Services"
        columns={columns}
        searchPlaceholder="Search name, slug or description"
        defaultSort={{ sort: "updatedAt", dir: "desc" }}
        rowHref={(s) => `/admin/services/${s.id}`}
        filters={[
          { key: "group", label: "Groups", options: GROUPS.map((g) => ({ value: g.key, label: g.name })) },
          { key: "category", label: "Categories", options: categories.map((c) => ({ value: c.id, label: c.name })) },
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
