"use client";

import { Copy, EyeOff, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Feedback";
import { Field, Input } from "@/components/ui/Field";
import { adminJson } from "@/lib/client/adminFetch";
import { pagePublicPath } from "@/lib/pagePath";

import { NewPageDialog } from "../NewPageDialog";

/**
 * Address, copy, take off the website and delete (docs/cms phase 10). These act at once (they are not
 * part of the draft): an address change keeps the old address working as a redirect.
 */
export function PageSettings({ page, perms, onChanged }) {
  const toast = useToast();
  const router = useRouter();
  const [slug, setSlug] = useState(page.slug);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copying, setCopying] = useState(false);
  const [pages, setPages] = useState([]);
  const home = page.slug === "home";

  useEffect(() => {
    if (copying)
      adminJson("/api/admin/pages").then(
        (r) => r.ok && setPages(r.data.pages.map((p) => ({ id: p.id, title: p.title }))),
      );
  }, [copying]);

  async function patch(json, done) {
    setBusy(true);
    setError("");
    const r = await adminJson(`/api/admin/pages/${page.id}`, { method: "PATCH", json });
    setBusy(false);
    if (!r.ok) return setError(r.data?.fields?.slug ?? r.data?.error ?? "Could not save.");
    onChanged(r.data.page);
    toast.success(done);
  }

  async function remove() {
    if (
      !window.confirm(`Delete "${page.content.title}"? It goes to the Trash and can be restored for 30 days.`)
    )
      return;
    setBusy(true);
    const r = await adminJson(`/api/admin/pages/${page.id}`, { method: "DELETE" });
    setBusy(false);
    if (!r.ok) return setError(r.data?.error ?? "Could not delete the page.");
    toast.success("Page moved to the Trash.");
    router.replace("/admin/pages");
  }

  return (
    <section className="flex flex-col gap-4 surface-card p-5">
      <h2 className="text-h4 text-primary">Page address and actions</h2>
      {!home ? (
        <div className="flex flex-wrap items-end gap-3">
          <Field
            label="Address"
            hint={`Opens at ${pagePublicPath(slug || page.slug)}. The old address keeps working.`}
            error={error}
            className="min-w-[16rem] flex-1"
          >
            <Input
              value={slug}
              maxLength={60}
              disabled={!perms.update || busy}
              onChange={(e) =>
                setSlug(
                  e.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9-]/g, "-")
                    .replace(/-+/g, "-"),
                )
              }
            />
          </Field>
          {perms.update && slug !== page.slug ? (
            <Button
              onClick={() => patch({ slug }, "Address changed. The old address now redirects here.")}
              loading={busy}
            >
              Save address
            </Button>
          ) : null}
        </div>
      ) : (
        <p className="text-sm text-muted">The home page always opens at /.</p>
      )}
      {error && home ? <p className="text-sm text-error">{error}</p> : null}
      <div className="flex flex-wrap gap-2">
        {perms.create ? (
          <Button variant="secondary" size="sm" onClick={() => setCopying(true)}>
            <Copy aria-hidden="true" /> Make a copy
          </Button>
        ) : null}
        {perms.update && !home && page.status === "PUBLISHED" ? (
          <Button
            variant="secondary"
            size="sm"
            disabled={busy}
            onClick={() =>
              window.confirm("Take this page off the website? It stays saved here.") &&
              patch({ unpublish: true }, "The page is off the website.")
            }
          >
            <EyeOff aria-hidden="true" /> Take off the website
          </Button>
        ) : null}
        {perms.delete && !home ? (
          <Button variant="ghost" size="sm" disabled={busy} onClick={remove} className="text-error">
            <Trash2 aria-hidden="true" /> Delete page
          </Button>
        ) : null}
      </div>
      {copying ? (
        <NewPageDialog
          open={copying}
          onClose={() => setCopying(false)}
          pages={pages.length ? pages : [{ id: page.id, title: page.content.title }]}
          copyFrom={page.id}
        />
      ) : null}
    </section>
  );
}
