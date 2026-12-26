"use client";

import { ChevronRight, FileText, LayoutTemplate, Plus, Scale } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Feedback";
import { adminJson } from "@/lib/client/adminFetch";

import { NewPageDialog } from "./NewPageDialog";

const when = (d) =>
  d
    ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" }).format(new Date(d))
    : "never";

function PageCard({ p }) {
  return (
    <Link
      href={`/admin/pages/${p.id}`}
      className="group flex h-full lift flex-col overflow-hidden surface-card"
    >
      <span className="relative block aspect-[16/9] bg-surface">
        {p.thumb ? (
          // eslint-disable-next-line @next/next/no-img-element -- small library thumbnail (Cloudinary URL)
          <img src={p.thumb} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-muted">
            {p.template ? (
              <LayoutTemplate aria-hidden="true" className="size-8" strokeWidth={1.2} />
            ) : p.legal ? (
              <Scale aria-hidden="true" className="size-8" strokeWidth={1.2} />
            ) : (
              <FileText aria-hidden="true" className="size-8" strokeWidth={1.2} />
            )}
          </span>
        )}
      </span>
      <span className="flex flex-1 flex-col gap-2 p-4">
        <span className="flex flex-wrap items-center gap-2 font-semibold text-ink">
          {p.template ?? p.title}
          <Badge tone={p.status === "PUBLISHED" ? "success" : "neutral"}>
            {p.status === "PUBLISHED" ? "Published" : "Not published"}
          </Badge>
          {p.draftAt ? <Badge tone="accent">Unpublished changes</Badge> : null}
        </span>
        <span className="text-sm text-muted">
          <span className="font-data">{p.path}</span> · {p.sections} sections
        </span>
        <span className="mt-auto flex items-center justify-between text-[0.8125rem] text-muted">
          Published {when(p.publishedAt)}
          <ChevronRight
            aria-hidden="true"
            className="size-4 transition-transform group-hover:translate-x-0.5"
          />
        </span>
      </span>
    </Link>
  );
}

/** Admin > Pages: page cards in two groups and a New page button. */
export function PagesList({ pages, canCreate, canPublish }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const toast = useToast();
  const drafts = pages.filter((p) => p.draftAt).length;
  async function publishAll() {
    if (
      !window.confirm(
        `Publish all ${drafts} page(s) with unpublished changes? Visitors will see them straight away.`,
      )
    )
      return;
    setBusy(true);
    const r = await adminJson("/api/admin/pages/publish-all", { method: "POST", json: {} });
    setBusy(false);
    if (!r.ok) return toast.error(r.data?.error ?? "Could not publish.");
    if (r.data.failed.length)
      toast.error(`Not published: ${r.data.failed.map((f) => `${f.title} (${f.error})`).join("; ")}`);
    if (r.data.done.length) toast.success(`Published: ${r.data.done.join(", ")}`);
    router.refresh();
  }
  const main = pages.filter((p) => !p.legal && !p.template);
  const templates = pages.filter((p) => p.template);
  const legal = pages.filter((p) => p.legal);
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap gap-2">
        {canCreate ? (
          <Button onClick={() => setOpen(true)}>
            <Plus aria-hidden="true" /> New page
          </Button>
        ) : null}
        {canPublish && drafts ? (
          <Button variant="secondary" loading={busy} onClick={publishAll}>
            Publish all drafts ({drafts})
          </Button>
        ) : null}
      </div>
      {[
        ["Website pages", main, null],
        [
          "Fixed pages",
          templates,
          "Pages the website builds from your services, FAQ and contact details. Change their banner, settings and extra blocks; the address stays.",
        ],
        ["Legal pages", legal, null],
      ].map(([label, list, note]) =>
        list.length ? (
          <section key={label} className="flex flex-col gap-3">
            <h2 className="text-h4 text-primary">{label}</h2>
            {note ? <p className="-mt-1 max-w-3xl text-sm text-muted">{note}</p> : null}
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((p) => (
                <li key={p.id}>
                  <PageCard p={p} />
                </li>
              ))}
            </ul>
          </section>
        ) : null,
      )}
      {open ? (
        <NewPageDialog open={open} onClose={() => setOpen(false)} pages={pages.filter((p) => !p.template)} />
      ) : null}
    </div>
  );
}
