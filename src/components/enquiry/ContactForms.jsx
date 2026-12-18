"use client";

import { CalendarHeart, MessageCircle, PhoneCall, Send } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { BookingForm } from "@/components/avni/BookingForm";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { cn } from "@/lib/utils";

import { Honeypot, Turnstile } from "./FormSecurity";
import { useEnquiry } from "./useEnquiry";

function FormError({ text }) {
  return text ? (
    <p role="alert" className="rounded-card bg-[color-mix(in_oklab,var(--c-error)_8%,var(--c-card))] px-4 py-3 text-sm text-error">
      {text}
    </p>
  ) : null;
}

/** A plain message (question, feedback, partnership...). */
function MessageForm({ initialMessage = "" }) {
  const f = useEnquiry("CONTACT", { type: "CONTACT", name: "", phone: "", email: "", area: "", message: initialMessage });
  const v = f.values;
  return (
    <form noValidate onSubmit={(e) => (e.preventDefault(), f.submit())} className="relative flex flex-col gap-4" aria-label="Send a message">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" required error={f.errors.name}>
          <Input value={v.name} onChange={(e) => f.set("name", e.target.value)} autoComplete="name" maxLength={80} />
        </Field>
        <Field label="Mobile number" required error={f.errors.phone}>
          <Input value={v.phone} onChange={(e) => f.set("phone", e.target.value)} type="tel" autoComplete="tel" maxLength={20} />
        </Field>
        <Field label="Email address" hint="Optional" error={f.errors.email}>
          <Input value={v.email} onChange={(e) => f.set("email", e.target.value)} type="email" autoComplete="email" />
        </Field>
        <Field label="Area / locality" error={f.errors.area}>
          <Input value={v.area} onChange={(e) => f.set("area", e.target.value)} maxLength={120} />
        </Field>
        <Field label="Message" required error={f.errors.message} className="sm:col-span-2">
          <Textarea value={v.message} onChange={(e) => f.set("message", e.target.value)} rows={5} maxLength={2000} />
        </Field>
      </div>
      <Honeypot value={f.honeypot} onChange={f.setHoneypot} />
      <Turnstile onToken={f.setToken} resetKey={f.resetKey} />
      <FormError text={f.formError} />
      <Button type="submit" size="lg" loading={f.busy} disabled={f.busy} className="self-start">
        Send message <Send aria-hidden="true" />
      </Button>
    </form>
  );
}

/** Name + number only: we call back. */
function CallbackForm() {
  const f = useEnquiry("CALLBACK", { type: "CALLBACK", name: "", phone: "", email: "", area: "", message: "" });
  const v = f.values;
  return (
    <form noValidate onSubmit={(e) => (e.preventDefault(), f.submit())} className="relative flex flex-col gap-4" aria-label="Request a call back">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" required error={f.errors.name}>
          <Input value={v.name} onChange={(e) => f.set("name", e.target.value)} autoComplete="name" maxLength={80} />
        </Field>
        <Field label="Mobile number" required error={f.errors.phone}>
          <Input value={v.phone} onChange={(e) => f.set("phone", e.target.value)} type="tel" autoComplete="tel" maxLength={20} />
        </Field>
        <Field label="What is it about?" hint="Optional, e.g. bridal package for March" error={f.errors.message} className="sm:col-span-2">
          <Input value={v.message} onChange={(e) => f.set("message", e.target.value)} maxLength={300} />
        </Field>
      </div>
      <Honeypot value={f.honeypot} onChange={f.setHoneypot} />
      <Turnstile onToken={f.setToken} resetKey={f.resetKey} />
      <FormError text={f.formError} />
      <Button type="submit" size="lg" loading={f.busy} disabled={f.busy} className="self-start">
        Call me back <PhoneCall aria-hidden="true" />
      </Button>
    </form>
  );
}

const TABS = [
  { key: "book", label: "Book a visit", Icon: CalendarHeart },
  { key: "message", label: "Ask a question", Icon: MessageCircle },
  { key: "callback", label: "Request a call back", Icon: PhoneCall },
];

/** Contact page forms with tabs. ?topic= prefills the question form (e.g. from search). */
export function ContactForms({ whatsapp, bookingNote }) {
  const params = useSearchParams();
  const topic = (params.get("topic") ?? "").slice(0, 120);
  const [tab, setTab] = useState(topic ? "message" : "book");
  return (
    <div className="flex flex-col gap-8">
      <div role="tablist" aria-label="Choose a form" className="grid grid-cols-3 gap-1 rounded-full bg-surface p-1">
        {TABS.map(({ key, label, Icon }) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={cn(
              "inline-flex h-12 items-center justify-center gap-2 rounded-full px-2 text-[0.84rem] transition-colors sm:text-[0.92rem]",
              tab === key ? "bg-card text-primary shadow-sm" : "text-muted hover:text-primary",
            )}
          >
            <Icon aria-hidden="true" className="hidden size-4 sm:block" strokeWidth={1.6} />
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel">
        {tab === "book" ? <BookingForm whatsapp={whatsapp} bookingNote={bookingNote} /> : null}
        {tab === "message" ? <MessageForm initialMessage={topic ? `I am looking for: ${topic}` : ""} /> : null}
        {tab === "callback" ? <CallbackForm /> : null}
      </div>
    </div>
  );
}
