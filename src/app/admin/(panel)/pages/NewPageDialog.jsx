"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Checkbox, Field, Input, Select } from "@/components/ui/Field";
import { Alert } from "@/components/ui/Static";
import { adminJson } from "@/lib/client/adminFetch";

const toSlug = (s) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .split("-")
    .slice(0, 7)
    .join("-");

/** New page: name, address, start (blank or a copy) and whether it joins the main menu (hidden at first). */
export function NewPageDialog({ open, onClose, pages, copyFrom = "blank" }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [from, setFrom] = useState(copyFrom);
  const [addToMenu, setAddToMenu] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState({});

  async function create(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setFields({});
    const r = await adminJson("/api/admin/pages", { method: "POST", json: { title, slug, from, addToMenu } });
    setBusy(false);
    if (!r.ok) {
      setFields(r.data?.fields ?? {});
      return setError(r.data?.error ?? "Could not create the page.");
    }
    onClose?.();
    router.push(`/admin/pages/${r.data.id}`);
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={from === "blank" ? "New page" : "Copy a page"}
      description="It starts unpublished. Edit it, then press Publish to put it on the website."
    >
      <form onSubmit={create} noValidate className="flex flex-col gap-5">
        {error ? <Alert tone="error">{error}</Alert> : null}
        <Field label="Page name" error={fields.title}>
          <Input
            value={title}
            maxLength={80}
            autoFocus
            onChange={(e) => {
              setTitle(e.target.value);
              if (!slugTouched) setSlug(toSlug(e.target.value));
            }}
          />
        </Field>
        <Field
          label="Address"
          hint={`The page opens at /${slug || "…"}. For a legal page start it with legal-, e.g. legal-refunds.`}
          error={fields.slug}
        >
          <Input
            value={slug}
            maxLength={60}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(toSlug(e.target.value));
            }}
          />
        </Field>
        <Field label="Start from">
          <Select value={from} onChange={(e) => setFrom(e.target.value)}>
            <option value="blank">A blank page (title and a text block)</option>
            {pages.map((p) => (
              <option key={p.id} value={p.id}>
                A copy of {p.title}
              </option>
            ))}
          </Select>
        </Field>
        <Checkbox
          label="Add a link to the main menu (hidden until you show it in Header & footer > Menus)"
          checked={addToMenu}
          onChange={(e) => setAddToMenu(e.target.checked)}
        />
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={busy} disabled={title.trim().length < 2 || !slug}>
            Create page
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
