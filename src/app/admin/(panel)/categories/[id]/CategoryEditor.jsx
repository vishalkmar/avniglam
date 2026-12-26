"use client";

import { ExternalLink, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { BlockListEditor } from "@/components/admin/BlockListEditor";
import { STATUS_OPTIONS } from "@/components/admin/catalogue/StatusBadge";
import { PageHeader } from "@/components/admin/EmptyState";
import { FormBuilder, useZodForm } from "@/components/admin/FormBuilder";
import { RevisionHistory } from "@/components/admin/RevisionHistory";
import { SaveBar } from "@/components/admin/SaveBar";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Feedback";
import { Field, Select } from "@/components/ui/Field";
import { Alert, Skeleton } from "@/components/ui/Static";
import { Tabs } from "@/components/ui/Tabs";
import {
  BLOCK_LABEL,
  EMPTY_CATEGORY_CONTENT,
  EXTRA_BLOCK_TYPES,
  HIDEABLE_BLOCKS,
} from "@/lib/catalogue/categoryContent";
import { GROUPS } from "@/lib/catalogue/groups";
import { adminJson } from "@/lib/client/adminFetch";
import { categorySchema, slugify } from "@/lib/validation/catalogue";

import { CategoryServices } from "./CategoryServices";

const EMPTY = {
  name: "",
  slug: "",
  group: "",
  tagline: "",
  intro: "",
  guide: "",
  faqs: [],
  imageId: null,
  status: "DRAFT",
  seo: { title: "", description: "", noindex: false },
  content: EMPTY_CATEGORY_CONTENT,
};

const fields = (isNew, canPublish) => [
  { name: "name", label: "Category name", required: true, maxLength: 80 },
  {
    name: "slug",
    label: "URL slug",
    required: true,
    maxLength: 80,
    hint: isNew
      ? "Filled from the name; you can change it."
      : "Changing it adds a redirect from the old address automatically.",
  },
  {
    name: "group",
    label: "Group",
    type: "select",
    required: true,
    placeholder: "Choose a group",
    options: GROUPS.map((g) => ({ value: g.key, label: g.name })),
  },
  {
    name: "status",
    label: "Status",
    type: "select",
    options: STATUS_OPTIONS,
    disabled: !canPublish,
    hint: canPublish ? undefined : "Only a publisher can change this.",
  },
  {
    name: "tagline",
    label: "Tagline (cards)",
    maxLength: 160,
    wide: true,
    hint: "One line shown on category cards, e.g. “Deep cleansing, glow and calm skin.”",
  },
  {
    name: "intro",
    label: "Introduction",
    type: "textarea",
    rows: 4,
    maxLength: 900,
    hint: "Shown at the top of the category page. Two or three plain sentences.",
  },
  {
    name: "imageId",
    label: "Category image",
    type: "media",
    folder: "categories",
    hint: "Optional. Without one, a matching stock photo is used.",
  },
  {
    name: "guide",
    label: "Extra text (optional)",
    type: "richtext",
    hint: "Shown below the services, e.g. how to choose between them.",
  },
  {
    name: "faqs",
    label: "Questions clients ask",
    type: "repeater",
    itemLabel: "question",
    max: 20,
    fields: [
      { name: "q", label: "Question", maxLength: 200 },
      { name: "a", label: "Answer", type: "textarea", rows: 3, maxLength: 1200 },
    ],
  },
];

const seoFields = [
  {
    name: "seo",
    label: "Search engines",
    type: "group",
    hint: "Leave empty to use the category name and introduction.",
    fields: [
      { name: "title", label: "Page title", maxLength: 70 },
      { name: "description", label: "Description", maxLength: 170, wide: true },
      { name: "noindex", label: "Hide this page from search engines", type: "checkbox", wide: true },
    ],
  },
];

/** This category's page over the category template (Admin > Pages > Category pages). */
const pageFields = [
  {
    name: "content",
    label: "This category's page",
    type: "group",
    hint: "Empty fields follow the category template and the group. The layout for all categories is in Pages > Fixed pages > Category pages.",
    fields: [
      {
        name: "eyebrow",
        label: "Banner: small line above the name",
        maxLength: 80,
        hint: "Empty = the group name.",
      },
      {
        name: "title",
        label: "Banner: title",
        maxLength: 120,
        hint: "Empty = the category name. *Stars* give the script style.",
      },
      {
        name: "photo2",
        label: "Banner: second photo",
        type: "media",
        folder: "categories",
        hint: "Empty = a photo from the group.",
      },
      {
        name: "photo3",
        label: "Banner: third photo",
        type: "media",
        folder: "categories",
        hint: "Empty = a photo from the group.",
      },
      {
        name: "tint",
        label: "Colour: strong (buttons, price)",
        type: "color",
        hint: "Empty = the group colour.",
      },
      {
        name: "soft",
        label: "Colour: soft (banner background)",
        type: "color",
        hint: "Empty = the group colour.",
      },
      {
        name: "showFrom",
        label: 'Show the "Starting from" price on the banner',
        type: "checkbox",
        wide: true,
      },
      {
        name: "whatsappText",
        label: "WhatsApp question",
        maxLength: 200,
        wide: true,
        hint: "Message the Ask on WhatsApp button starts with. {brand} and {name} are filled in. Empty = Site texts.",
      },
      {
        name: "hide",
        label: "Hide these blocks on this page",
        type: "checklist",
        wide: true,
        options: HIDEABLE_BLOCKS.map((t) => ({ value: t, label: BLOCK_LABEL(t) })),
      },
    ],
  },
];

/** Category editor (Phase 12 todo 03). */
export function CategoryEditor({ categoryId, perms }) {
  const router = useRouter();
  const toast = useToast();
  const isNew = !categoryId;
  const [loaded, setLoaded] = useState(isNew ? { category: EMPTY, serviceCount: 0 } : null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isNew) return undefined;
    let live = true;
    adminJson(`/api/admin/categories/${categoryId}`).then((res) => {
      if (!live) return;
      if (!res.ok)
        return setError(
          res.status === 404
            ? "This category does not exist or was deleted."
            : (res.data?.error ?? "Could not load the category."),
        );
      setLoaded(res.data);
    });
    return () => {
      live = false;
    };
  }, [categoryId, isNew]);

  if (error) return <Alert tone="error">{error}</Alert>;
  if (!loaded) return <Skeleton className="h-96" />;
  return (
    <Form
      key={categoryId ?? "new"}
      categoryId={categoryId}
      initial={loaded.category}
      serviceCount={loaded.serviceCount}
      perms={perms}
      router={router}
      toast={toast}
    />
  );
}

function Form({ categoryId, initial, serviceCount, perms, router, toast }) {
  const isNew = !categoryId;
  const base = useZodForm(categorySchema, initial);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const [error, setError] = useState("");
  const [history, setHistory] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [count, setCount] = useState(serviceCount);
  const onCount = useCallback((n) => setCount(n), []);
  const [targets, setTargets] = useState(null);
  const [plan, setPlan] = useState("move");
  const [moveTo, setMoveTo] = useState("");
  const [deleting, setDeleting] = useState(false);
  // Navigate only after the unsaved-changes guard has been released (it traps history while dirty).
  const [goTo, setGoTo] = useState(null);
  useEffect(() => {
    if (goTo) router.replace(goTo);
  }, [goTo, router]);

  // New category: the slug follows the name until the editor types their own.
  const form = {
    ...base,
    set: (name, value) => {
      base.set(name, value);
      if (name === "name" && !slugTouched) base.set("slug", slugify(value));
      if (name === "slug") setSlugTouched(true);
    },
  };

  async function save() {
    const check = form.validate();
    if (!check.ok) return setError("Please fix the highlighted fields.");
    setSaving(true);
    setError("");
    const res = await adminJson(isNew ? "/api/admin/categories" : `/api/admin/categories/${categoryId}`, {
      method: isNew ? "POST" : "PUT",
      json: check.data,
    });
    setSaving(false);
    if (!res.ok) {
      form.setErrors(res.data?.fields ?? {});
      return setError(res.data?.error ?? "Could not save.");
    }
    base.markSaved(check.data);
    setSavedAt(new Date());
    toast.success(isNew ? "Category created." : "Category saved.");
    if (isNew) setGoTo(`/admin/categories/${res.data.id}`);
  }

  async function openDelete() {
    setConfirmDelete(true);
    if (!targets) {
      const r = await adminJson(`/api/admin/categories/${categoryId}/services`);
      if (r.ok) setTargets(r.data);
    }
  }

  async function remove() {
    setDeleting(true);
    const own = targets?.own ?? [];
    if (own.length) {
      // First the services: to another category, or to the Trash with the category.
      const r = await adminJson(`/api/admin/categories/${categoryId}/services`, {
        method: "POST",
        json:
          plan === "move"
            ? { action: "move", ids: own.map((s) => s.id), to: moveTo }
            : { action: "trash", ids: own.map((s) => s.id) },
      });
      if (!r.ok) {
        setDeleting(false);
        return toast.error(r.data?.error ?? "Could not move the services.");
      }
    }
    const res = await adminJson(`/api/admin/categories/${categoryId}`, { method: "DELETE" });
    setDeleting(false);
    setConfirmDelete(false);
    if (!res.ok) return toast.error(res.data?.error ?? "Could not delete.");
    toast.success("Category deleted.");
    setGoTo("/admin/categories");
  }

  const live = initial.status === "PUBLISHED" && !isNew;
  return (
    <>
      <PageHeader
        title={isNew ? "New category" : initial.name}
        description={
          isNew
            ? "Add a service category."
            : `/services/${initial.slug} · ${count === 1 ? "1 service" : `${count} services`}`
        }
        actions={
          <>
            {live ? (
              <Button href={`/services/${initial.slug}`} variant="secondary" size="sm" target="_blank">
                <ExternalLink aria-hidden="true" /> View on website
              </Button>
            ) : null}
            {!isNew && perms.delete ? (
              <Button variant="ghost" size="sm" className="text-error" onClick={openDelete}>
                <Trash2 aria-hidden="true" /> Delete
              </Button>
            ) : null}
          </>
        }
      />
      {error ? (
        <Alert tone="error" className="mb-4">
          {error}
        </Alert>
      ) : null}
      <Tabs
        label="Category"
        tabs={[
          {
            id: "details",
            label: "Details",
            content: (
              <fieldset disabled={!perms.update} className="surface-card p-5 md:p-6">
                <legend className="sr-only">Category details</legend>
                <FormBuilder form={form} fields={fields(isNew, perms.publish)} />
              </fieldset>
            ),
          },
          {
            id: "page",
            label: "Page",
            content: (
              <div className="flex flex-col gap-5">
                <fieldset disabled={!perms.update} className="surface-card p-5 md:p-6">
                  <legend className="sr-only">This category&apos;s page</legend>
                  <FormBuilder form={form} fields={pageFields} />
                </fieldset>
                <section className="flex flex-col gap-3 surface-card p-5 md:p-6">
                  <h2 className="text-h4 text-primary">Blocks only on this page</h2>
                  <p className="text-sm text-muted">
                    Shown above the booking band, after the template&apos;s blocks. Save the category to keep them.
                  </p>
                  <BlockListEditor
                    value={form.values.content?.extra ?? []}
                    onChange={(extra) => form.set("content", { ...form.values.content, extra })}
                    types={EXTRA_BLOCK_TYPES}
                    disabled={!perms.update}
                    emptyText="None. Add an offer banner, a price list, a video or some text."
                  />
                </section>
              </div>
            ),
          },
          ...(isNew
            ? []
            : [
                {
                  id: "services",
                  label: `Services (${count})`,
                  content: <CategoryServices categoryId={categoryId} perms={perms} onCountChange={onCount} />,
                },
              ]),
          {
            id: "seo",
            label: "Search engines",
            content: (
              <fieldset disabled={!perms.update} className="surface-card p-5 md:p-6">
                <legend className="sr-only">Search engines</legend>
                <FormBuilder form={form} fields={seoFields} />
              </fieldset>
            ),
          },
        ]}
      />
      {perms.update ? (
        <SaveBar
          dirty={base.dirty && !goTo}
          saving={saving}
          savedAt={savedAt}
          onPublish={save}
          publishLabel={isNew ? "Create category" : "Save category"}
          onHistory={isNew ? undefined : () => setHistory(true)}
        />
      ) : null}
      {!isNew ? (
        <RevisionHistory
          open={history}
          onClose={() => setHistory(false)}
          entity="category"
          entityId={categoryId}
          onRestore={(data) => {
            form.load({ ...initial, ...data, slug: form.values.slug });
            toast.info("Older version loaded (the URL slug is kept). Save to make it live.");
          }}
        />
      ) : null}
      <Dialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete this category?"
        description="It goes to the Trash (Settings > Trash) and can be restored for 30 days."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmDelete(false)}>
              Cancel
            </Button>
            <Button
              onClick={remove}
              loading={deleting}
              disabled={!targets || (targets.own.length > 0 && plan === "move" && !moveTo)}
            >
              Delete category
            </Button>
          </>
        }
      >
        {targets?.own.length ? (
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-2 text-sm text-ink">
              {targets.own.length === 1
                ? "It has 1 service. What should happen to it?"
                : `It has ${targets.own.length} services. What should happen to them?`}
            </legend>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="plan"
                checked={plan === "move"}
                onChange={() => setPlan("move")}
                className="accent-[var(--c-primary)]"
              />{" "}
              Move them to another category
            </label>
            {plan === "move" ? (
              <Field label="Move to">
                <Select value={moveTo} onChange={(e) => setMoveTo(e.target.value)}>
                  <option value="">Choose a category</option>
                  {targets.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </Field>
            ) : null}
            {perms.deleteService ? (
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="plan"
                  checked={plan === "trash"}
                  onChange={() => setPlan("trash")}
                  className="accent-[var(--c-primary)]"
                />{" "}
                Delete them too (to the Trash)
              </label>
            ) : null}
          </fieldset>
        ) : null}
      </Dialog>
    </>
  );
}
