"use client";

import { Copy, ExternalLink, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { BlockListEditor } from "@/components/admin/BlockListEditor";
import { ServiceGalleryField } from "@/components/admin/catalogue/ServiceMediaFields";
import { STATUS_OPTIONS } from "@/components/admin/catalogue/StatusBadge";
import { PageHeader } from "@/components/admin/EmptyState";
import { FormBuilder, useZodForm } from "@/components/admin/FormBuilder";
import { RevisionHistory } from "@/components/admin/RevisionHistory";
import { SaveBar } from "@/components/admin/SaveBar";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Feedback";
import { Alert, Skeleton } from "@/components/ui/Static";
import { Tabs } from "@/components/ui/Tabs";
import { BLOCK_LABEL } from "@/lib/catalogue/categoryContent";
import { EMPTY_SERVICE_CONTENT, EXTRA_BLOCK_TYPES, SERVICE_HIDEABLE } from "@/lib/catalogue/serviceContent";
import { adminJson } from "@/lib/client/adminFetch";
import { serviceSchema, slugify } from "@/lib/validation/catalogue";

const EMPTY = {
  name: "",
  slug: "",
  categoryId: "",
  alsoIn: [],
  summary: "",
  description: "",
  benefits: [],
  includes: [],
  suitableFor: [],
  preparation: "",
  aftercare: "",
  duration: "",
  priceFrom: null,
  priceNote: "Starting price. Final price is confirmed on call before your visit.",
  showPrice: true,
  faqs: [],
  featured: false,
  isPackage: false,
  status: "DRAFT",
  seo: { title: "", description: "", noindex: false },
  imageId: null,
  gallery: [],
  content: EMPTY_SERVICE_CONTENT,
};

/** Editor tabs: which form groups each one shows. */
const TABS = [
  { id: "details", label: "Details", groups: ["basics", "price"] },
  { id: "content", label: "Content", groups: ["about", "details", "care", "faqs"] },
  { id: "photos", label: "Photos", groups: ["images"] },
  { id: "page", label: "Page", groups: ["page"] },
  { id: "seo", label: "Search engines", groups: ["seo"] },
];

function groups({ categories, isNew, canPublish }) {
  return [
    {
      id: "basics",
      title: "Basics",
      fields: [
        { name: "name", label: "Service name", required: true, maxLength: 120 },
        {
          name: "slug",
          label: "URL slug",
          required: true,
          maxLength: 80,
          hint: isNew
            ? "Filled from the name; the page will be /service/<slug>."
            : "Changing it adds a redirect from the old address automatically.",
        },
        {
          name: "categoryId",
          label: "Main category",
          type: "select",
          required: true,
          placeholder: "Choose a category",
          options: categories.map((c) => ({ value: c.id, label: c.name })),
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
          name: "alsoIn",
          label: "Also show in these categories",
          type: "checklist",
          wide: true,
          hint: "One service, one page: tick other categories where it should also appear (e.g. Hair Spa in Pre-Bridal).",
          options: categories.map((c) => ({ value: c.id, label: c.name })),
        },
      ],
    },
    {
      id: "price",
      title: "Price and duration",
      fields: [
        {
          name: "priceFrom",
          label: "Starting price (₹)",
          type: "number",
          placeholder: "e.g. 1499",
          hint: "Whole rupees. Shown as “Starting from ₹1,499”.",
        },
        { name: "duration", label: "Duration", maxLength: 60, placeholder: "e.g. 60–75 min" },
        {
          name: "showPrice",
          label: "Show the starting price on the website",
          type: "checkbox",
          hint: "Untick to show “Price on request”.",
        },
        { name: "priceNote", label: "Price note", maxLength: 160, wide: true },
        { name: "featured", label: "Popular (home page and services hub)", type: "checkbox" },
        { name: "isPackage", label: "This is a package (shown under Featured Packages)", type: "checkbox" },
      ],
    },
    {
      id: "about",
      title: "About the service",
      fields: [
        {
          name: "summary",
          label: "Short description (cards)",
          type: "textarea",
          rows: 2,
          maxLength: 300,
          hint: "One or two lines shown on service cards and in search results.",
        },
        {
          name: "description",
          label: "Detailed description",
          type: "textarea",
          rows: 8,
          maxLength: 5000,
          hint: "Plain text. Leave a blank line between paragraphs. Do not promise medical results.",
        },
      ],
    },
    {
      id: "details",
      title: "Benefits, what is included and who it suits",
      fields: [
        {
          name: "benefits",
          label: "Benefits",
          type: "tags",
          wide: true,
          placeholder: "Type a benefit and press Enter",
        },
        {
          name: "includes",
          label: "What is included (in order)",
          type: "tags",
          wide: true,
          placeholder: "e.g. Cleansing and exfoliation",
        },
        {
          name: "suitableFor",
          label: "Suitable for",
          type: "tags",
          wide: true,
          placeholder: "e.g. Oily and acne-prone skin",
        },
      ],
    },
    {
      id: "care",
      title: "Preparation and aftercare",
      fields: [
        { name: "preparation", label: "Before the appointment", type: "textarea", rows: 3, maxLength: 1500 },
        { name: "aftercare", label: "Aftercare", type: "textarea", rows: 3, maxLength: 1500 },
      ],
    },
    {
      id: "faqs",
      title: "Questions clients ask",
      fields: [
        {
          name: "faqs",
          label: "FAQs",
          type: "repeater",
          itemLabel: "question",
          max: 20,
          fields: [
            { name: "q", label: "Question", maxLength: 200 },
            { name: "a", label: "Answer", type: "textarea", rows: 3, maxLength: 1200 },
          ],
        },
      ],
    },
    {
      id: "images",
      title: "Images",
      fields: [
        {
          name: "imageId",
          label: "Main image",
          type: "media",
          folder: "services",
          hint: "Shown on service cards and at the top of the service page. Without one, a matching stock photo is used.",
        },
      ],
      custom: "gallery",
    },
    {
      id: "page",
      title: "This service's page",
      fields: [
        {
          name: "content",
          label: "",
          type: "group",
          hint: "Empty fields follow the service template (Pages > Fixed pages > Service pages).",
          fields: [
            {
              name: "badge",
              label: "Own badge on the photo and cards",
              maxLength: 24,
              hint: "e.g. New, Bestseller, Festive offer. Empty = none.",
            },
            {
              name: "photoPosition",
              label: "Main photo framing",
              type: "select",
              options: [
                { value: "", label: "As now (a little above the middle)" },
                { value: "top", label: "Show the top" },
                { value: "center", label: "Centre" },
                { value: "bottom", label: "Show the bottom" },
              ],
            },
            {
              name: "whatsappText",
              label: "WhatsApp message",
              maxLength: 300,
              wide: true,
              hint: "Message the Enquire on WhatsApp button starts with. {name}, {brand} and {price} are filled in. Empty = the standard message.",
            },
            {
              name: "relatedMode",
              label: "Related services",
              type: "select",
              options: [
                { value: "auto", label: "Automatic (same category first)" },
                { value: "chosen", label: "The ones I choose below" },
              ],
            },
            {
              name: "related",
              label: "Chosen related services",
              type: "services",
              max: 12,
              wide: true,
              hint: 'Used when "The ones I choose" is selected.',
            },
            {
              name: "packageItems",
              label: "Services in this package",
              type: "services",
              max: 12,
              wide: true,
              hint: 'Listed under "In this package" on the page. Leave empty for a single service.',
            },
            {
              name: "hide",
              label: "Hide these blocks on this page",
              type: "checklist",
              wide: true,
              options: SERVICE_HIDEABLE.map((t) => ({ value: t, label: BLOCK_LABEL(t) })),
            },
          ],
        },
      ],
      custom: "blocks",
    },
    {
      id: "seo",
      title: "Search engines",
      fields: [
        {
          name: "seo",
          label: "Search result",
          type: "group",
          hint: "Leave empty to use the service name and short description.",
          fields: [
            { name: "title", label: "Page title", maxLength: 70 },
            { name: "description", label: "Description", maxLength: 170, wide: true },
            { name: "noindex", label: "Hide this page from search engines", type: "checkbox", wide: true },
          ],
        },
      ],
    },
  ];
}

/** Service editor. */
export function ServiceEditor({ serviceId, categories, perms }) {
  const isNew = !serviceId;

  // "New service" from a category's Services tab starts in that category.
  const [loaded, setLoaded] = useState(
    isNew ? { service: EMPTY, path: null } : null,
  );
  const [error, setError] = useState("");

  useEffect(() => {
    if (isNew) return undefined;
    let live = true;
    adminJson(`/api/admin/services/${serviceId}`).then((res) => {
      if (!live) return;
      if (!res.ok)
        return setError(
          res.status === 404
            ? "This service does not exist or was deleted."
            : (res.data?.error ?? "Could not load the service."),
        );
      setLoaded(res.data);
    });
    return () => {
      live = false;
    };
  }, [serviceId, isNew]);

  if (error) return <Alert tone="error">{error}</Alert>;
  if (!loaded) return <Skeleton className="h-96" />;
  return (
    <Form
      key={serviceId ?? "new"}
      serviceId={serviceId}
      initial={loaded.service}
      initialPath={loaded.path}
      categories={categories}
      perms={perms}
    />
  );
}

function Form({ serviceId, initial, initialPath, categories, perms }) {
  const router = useRouter();
  const toast = useToast();
  const isNew = !serviceId;
  const base = useZodForm(serviceSchema, initial);
  // "New service here" from a category's Services tab: /admin/services/new?category=<id> starts in that
  // category. Read after mount from the address (a search-params hook here trips Next's prerender check).
  const { set: setField } = base;
  useEffect(() => {
    if (serviceId) return;
    const wanted = new URLSearchParams(window.location.search).get("category");
    if (wanted && categories.some((c) => c.id === wanted)) setField("categoryId", wanted);
  }, [serviceId, categories, setField]);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const [error, setError] = useState("");
  const [history, setHistory] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [path, setPath] = useState(initialPath);
  const [live, setLive] = useState(initial.status === "PUBLISHED");
  const [slugTouched, setSlugTouched] = useState(!isNew);
  // Navigate only after the unsaved-changes guard has been released (it traps history while dirty).
  const [goTo, setGoTo] = useState(null);
  useEffect(() => {
    if (goTo) router.replace(goTo);
  }, [goTo, router]);

  const form = {
    ...base,
    set: (name, value) => {
      base.set(name, value);
      if (name === "name" && !slugTouched) base.set("slug", slugify(value));
      if (name === "slug") setSlugTouched(true);
    },
  };

  async function save() {
    const check = base.validate();
    if (!check.ok) {
      const first = Object.keys(check.errors)[0];
      return setError(`Please fix the highlighted fields${first ? ` (first: ${first})` : ""}.`);
    }
    setSaving(true);
    setError("");
    const res = await adminJson(isNew ? "/api/admin/services" : `/api/admin/services/${serviceId}`, {
      method: isNew ? "POST" : "PUT",
      json: check.data,
    });
    setSaving(false);
    if (!res.ok) {
      base.setErrors(res.data?.fields ?? {});
      return setError(res.data?.error ?? "Could not save.");
    }
    toast.success(isNew ? "Service created." : "Service saved.");
    if (isNew) {
      base.markSaved(check.data);
      return setGoTo(`/admin/services/${res.data.id}`);
    }
    base.markSaved(res.data.service);
    setPath(res.data.path);
    setLive(res.data.service.status === "PUBLISHED");
    setSavedAt(new Date());
  }

  async function duplicate() {
    const res = await adminJson(`/api/admin/services/${serviceId}/duplicate`, { method: "POST" });
    if (!res.ok) return toast.error(res.data?.error ?? "Could not duplicate.");
    toast.success("Draft copy created. You are now editing the copy.");
    router.push(`/admin/services/${res.data.id}`);
  }

  async function remove() {
    const res = await adminJson(`/api/admin/services/${serviceId}`, { method: "DELETE" });
    setConfirmDelete(false);
    if (!res.ok) return toast.error(res.data?.error ?? "Could not delete.");
    toast.success("Service deleted. Its old address now leads to the category page.");
    setGoTo("/admin/services");
  }

  const sections = groups({ categories, isNew, canPublish: perms.publish });
  return (
    <>
      <PageHeader
        title={isNew ? "New service" : initial.name}
        description={path ?? "Add a bookable service."}
        actions={
          <>
            {live && path ? (
              <Button href={path} variant="secondary" size="sm" target="_blank">
                <ExternalLink aria-hidden="true" /> View on website
              </Button>
            ) : null}
            {!isNew && perms.create ? (
              <Button variant="secondary" size="sm" onClick={duplicate}>
                <Copy aria-hidden="true" /> Duplicate
              </Button>
            ) : null}
            {!isNew && perms.delete ? (
              <Button variant="ghost" size="sm" className="text-error" onClick={() => setConfirmDelete(true)}>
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
        label="Service"
        tabs={TABS.map((tab) => ({
          id: tab.id,
          label: tab.label,
          content: (
            <fieldset disabled={!perms.update} className="flex flex-col gap-5">
              <legend className="sr-only">{tab.label}</legend>
              {sections
                .filter((g) => tab.groups.includes(g.id))
                .map((g) => (
                  <section
                    key={g.id}
                    aria-labelledby={`sec-${g.id}`}
                    className="flex flex-col gap-4 surface-card p-5 md:p-6"
                  >
                    <h2 id={`sec-${g.id}`} className="font-display text-lg text-primary">
                      {g.title}
                    </h2>
                    {g.fields.length ? <FormBuilder form={form} fields={g.fields} /> : null}
                    {g.custom === "gallery" ? (
                      <ServiceGalleryField
                        value={base.values.gallery}
                        onChange={(v) => base.set("gallery", v)}
                        errors={base.errors}
                        disabled={!perms.update}
                      />
                    ) : null}
                    {g.custom === "blocks" ? (
                      <div className="flex flex-col gap-3 border-t border-line pt-5">
                        <h3 className="text-h4 text-primary">Blocks only on this page</h3>
                        <p className="text-sm text-muted">
                          Shown above the booking band. Save the service to keep them.
                        </p>
                        <BlockListEditor
                          value={base.values.content?.extra ?? []}
                          onChange={(extra) => base.set("content", { ...base.values.content, extra })}
                          types={EXTRA_BLOCK_TYPES}
                          disabled={!perms.update}
                          emptyText="None. Add an offer banner, a video, a price list or some text."
                        />
                      </div>
                    ) : null}
                  </section>
                ))}
            </fieldset>
          ),
        }))}
      />
      {perms.update ? (
        <SaveBar
          dirty={base.dirty && !goTo}
          saving={saving}
          savedAt={savedAt}
          onPublish={save}
          publishLabel={isNew ? "Create service" : "Save service"}
          onHistory={isNew ? undefined : () => setHistory(true)}
        />
      ) : null}
      {!isNew ? (
        <RevisionHistory
          open={history}
          onClose={() => setHistory(false)}
          entity="service"
          entityId={serviceId}
          onRestore={(data) => {
            base.load({ ...EMPTY, ...data, slug: base.values.slug, status: base.values.status });
            toast.info("Older version loaded (URL slug and status are kept). Save to make it live.");
          }}
        />
      ) : null}
      <Dialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete this service?"
        description="It disappears from the website and its address redirects to its category page. Images stay in the media library."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmDelete(false)}>
              Cancel
            </Button>
            <Button onClick={remove}>Delete service</Button>
          </>
        }
      />
    </>
  );
}
