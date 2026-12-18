"use client";

import { CalendarDays, Check, LoaderCircle, Plus, Search, Send, X } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { Honeypot, Turnstile } from "@/components/enquiry/FormSecurity";
import { useEnquiry } from "@/components/enquiry/useEnquiry";
import { WhatsAppIcon } from "@/components/site/icons";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { cn } from "@/lib/utils";
import { TIME_SLOTS } from "@/lib/validation/enquiry";
import { whatsappHref } from "@/lib/whatsapp";

let optionsPromise = null;
/** Live service names, fetched once per page view and shared by every booking form. */
function loadOptions() {
  optionsPromise ??= fetch("/api/public/service-options", { credentials: "same-origin" })
    .then((r) => (r.ok ? r.json() : { options: [] }))
    .then((d) => d.options ?? [])
    .catch(() => {
      optionsPromise = null;
      return [];
    });
  return optionsPromise;
}

const todayIso = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

/** Chips for chosen services plus a searchable picker to add more. */
function ServicePicker({ value, onChange, labels, setLabels, error, options }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const listId = useId();
  const inputRef = useRef(null);
  const matches = useMemo(() => {
    const t = q.trim().toLowerCase();
    return options
      .filter((o) => !value.includes(o.slug))
      .filter((o) => !t || o.name.toLowerCase().includes(t) || o.category.toLowerCase().includes(t))
      .slice(0, 40);
  }, [q, options, value]);

  const add = (o) => {
    onChange([...value, o.slug]);
    setLabels((l) => ({ ...l, [o.slug]: o.name }));
    setQ("");
    setOpen(false);
  };

  return (
    <div className="flex flex-col gap-2">
      <span className="text-label text-ink">
        Services <span className="text-error" aria-hidden="true">*</span>
      </span>
      <ul className="flex flex-wrap gap-2" aria-label="Chosen services">
        {value.map((slug) => (
          <li key={slug}>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blush py-1.5 pr-1.5 pl-3.5 text-[0.88rem] text-primary ring-1 ring-[color-mix(in_oklab,var(--c-primary)_18%,transparent)]">
              <Check aria-hidden="true" className="size-3.5" />
              {labels[slug] ?? slug}
              <button
                type="button"
                onClick={() => onChange(value.filter((s) => s !== slug))}
                className="inline-flex size-6 items-center justify-center rounded-full hover:bg-card"
                aria-label={`Remove ${labels[slug] ?? slug}`}
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            </span>
          </li>
        ))}
        {value.length < 8 ? (
          <li>
            <button
              type="button"
              onClick={() => {
                setOpen((v) => !v);
                setTimeout(() => inputRef.current?.focus(), 0);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-[color-mix(in_oklab,var(--c-primary)_35%,transparent)] px-3.5 py-1.5 text-[0.88rem] text-primary hover:bg-blush"
              aria-expanded={open}
              aria-controls={listId}
            >
              <Plus aria-hidden="true" className="size-3.5" />
              {value.length ? "Add another service" : "Choose a service"}
            </button>
          </li>
        ) : null}
      </ul>
      {open ? (
        <div className="rounded-card bg-card p-2 shadow-md ring-1 ring-hairline">
          <label className="flex items-center gap-2 rounded-btn bg-surface px-3">
            <Search aria-hidden="true" className="size-4 text-muted" />
            <span className="sr-only">Search services</span>
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search e.g. facial, waxing, bridal"
              className="h-11 w-full bg-transparent text-[0.95rem] outline-none"
              onKeyDown={(e) => {
                if (e.key === "Escape") setOpen(false);
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (matches[0]) add(matches[0]);
                }
              }}
            />
          </label>
          <ul id={listId} className="mt-1 max-h-60 overflow-y-auto" role="listbox" aria-label="Services">
            {options.length === 0 ? (
              <li className="px-3 py-3 text-sm text-muted">Loading services…</li>
            ) : matches.length === 0 ? (
              <li className="px-3 py-3 text-sm text-muted">No service found. Mention it in the message below.</li>
            ) : (
              matches.map((o) => (
                <li key={o.slug} role="option" aria-selected="false">
                  <button
                    type="button"
                    onClick={() => add(o)}
                    className="flex w-full items-baseline justify-between gap-3 rounded-btn px-3 py-2 text-left text-[0.92rem] hover:bg-blush"
                  >
                    <span>{o.name}</span>
                    <span className="shrink-0 text-[0.75rem] text-muted">{o.category}</span>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      ) : null}
      {error ? (
        <p role="alert" className="text-[0.8125rem] text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Booking enquiry form. Preselects the service(s) passed in, validates with the server's own schema,
 * protects with Turnstile + honeypot + timing, and on success shows the thank-you page with a reference.
 * A "Send on WhatsApp" button composes the same details into a WhatsApp message instead.
 */
export function BookingForm({ preset = [], whatsapp = "", bookingNote = "", compact = false }) {
  const f = useEnquiry("BOOKING", {
    type: "BOOKING",
    services: preset.map((p) => p.slug),
    name: "",
    phone: "",
    email: "",
    preferredDate: "",
    preferredTime: "",
    area: "",
    address: "",
    people: 1,
    message: "",
  });
  const [labels, setLabels] = useState(() => Object.fromEntries(preset.map((p) => [p.slug, p.name])));
  const [options, setOptions] = useState([]);
  const v = f.values;

  useEffect(() => {
    let live = true;
    loadOptions().then((o) => live && setOptions(o));
    return () => {
      live = false;
    };
  }, []);

  const waText = [
    "Hi AVNI, I would like to book:",
    ...v.services.map((s) => `• ${labels[s] ?? s}`),
    v.preferredDate ? `Date: ${v.preferredDate}` : "",
    v.preferredTime ? `Time: ${v.preferredTime}` : "",
    v.people > 1 ? `People: ${v.people}` : "",
    v.area ? `Area: ${v.area}` : "",
    v.name ? `Name: ${v.name}` : "",
  ]
    .filter(Boolean)
    .join("\n");
  const wa = whatsappHref(whatsapp, waText);

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        f.submit();
      }}
      className="relative flex flex-col gap-5"
      aria-label="Booking enquiry"
    >
      <ServicePicker
        value={v.services}
        onChange={(list) => f.set("services", list)}
        labels={labels}
        setLabels={setLabels}
        error={f.errors.services}
        options={options}
      />

      <div className={cn("grid gap-4", !compact && "sm:grid-cols-2")}>
        <Field label="Your name" required error={f.errors.name}>
          <Input value={v.name} onChange={(e) => f.set("name", e.target.value)} autoComplete="name" maxLength={80} />
        </Field>
        <Field label="Mobile number" required error={f.errors.phone}>
          <Input
            value={v.phone}
            onChange={(e) => f.set("phone", e.target.value)}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="98100 12345"
            maxLength={20}
          />
        </Field>
        <Field label="Email address" hint="Optional, for a copy of your request" error={f.errors.email}>
          <Input value={v.email} onChange={(e) => f.set("email", e.target.value)} type="email" autoComplete="email" maxLength={254} />
        </Field>
        <Field label="Number of people" error={f.errors.people}>
          <Input
            value={v.people}
            onChange={(e) => f.set("people", e.target.value === "" ? "" : Number(e.target.value))}
            type="number"
            min={1}
            max={20}
            inputMode="numeric"
          />
        </Field>
        <Field label="Preferred date" required error={f.errors.preferredDate}>
          <Input
            value={v.preferredDate}
            onChange={(e) => f.set("preferredDate", e.target.value)}
            type="date"
            // Set when the picker is used, never during render (pages are prerendered).
            onFocus={(e) => {
              e.currentTarget.min = todayIso();
            }}
          />
        </Field>
        <Field label="Preferred time" required error={f.errors.preferredTime}>
          <Select value={v.preferredTime} onChange={(e) => f.set("preferredTime", e.target.value)} placeholder="Choose a time">
            {TIME_SLOTS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Area / locality" required error={f.errors.area} className={cn(!compact && "sm:col-span-2")}>
          <Input value={v.area} onChange={(e) => f.set("area", e.target.value)} autoComplete="address-level2" maxLength={120} placeholder="e.g. Sector 21, Model Town" />
        </Field>
        <Field label="Address" required error={f.errors.address} className={cn(!compact && "sm:col-span-2")}>
          <Textarea value={v.address} onChange={(e) => f.set("address", e.target.value)} rows={2} autoComplete="street-address" maxLength={400} placeholder="House / flat number, building, street, landmark" />
        </Field>
        <Field label="Anything we should know?" hint="Skin or hair concerns, outfit, occasion, preferred products" error={f.errors.message} className={cn(!compact && "sm:col-span-2")}>
          <Textarea value={v.message} onChange={(e) => f.set("message", e.target.value)} rows={3} maxLength={1500} />
        </Field>
      </div>

      <Honeypot value={f.honeypot} onChange={f.setHoneypot} />
      <Turnstile onToken={f.setToken} resetKey={f.resetKey} />

      {f.formError ? (
        <p role="alert" className="rounded-card bg-[color-mix(in_oklab,var(--c-error)_8%,var(--c-card))] px-4 py-3 text-sm text-error">
          {f.formError}
        </p>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button type="submit" size="lg" loading={f.busy} disabled={f.busy} className="sm:flex-1">
          {f.busy ? (
            <>
              Sending <LoaderCircle aria-hidden="true" className="hidden" />
            </>
          ) : (
            <>
              Send booking request <Send aria-hidden="true" />
            </>
          )}
        </Button>
        {wa ? (
          <Button href={wa} external variant="outline" size="lg" className="sm:flex-1">
            <WhatsAppIcon className="size-5" /> Send on WhatsApp
          </Button>
        ) : null}
      </div>
      <p className="flex items-start gap-2 text-[0.82rem] leading-relaxed text-muted">
        <CalendarDays aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent-text" />
        <span>
          This is a booking request, not a confirmed appointment. We will call or WhatsApp you to confirm the time and
          final price. {bookingNote}
        </span>
      </p>
    </form>
  );
}
