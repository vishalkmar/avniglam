"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { WhatsAppIcon } from "@/components/site/icons";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { whatsappHref } from "@/lib/whatsapp";

/**
 * The only form on the site. Nothing is sent to our server: the button opens WhatsApp with the details
 * written out as a message, and the visitor presses send there. `?topic=` (from search) fills the message.
 */
export function ContactForm({ whatsapp, brand, initialMessage = "" }) {
  const [v, setV] = useState({ name: "", service: "", date: "", area: "", message: initialMessage });
  const [errors, setErrors] = useState({});
  const set = (key) => (e) => {
    setV((s) => ({ ...s, [key]: e.target.value }));
    setErrors((s) => ({ ...s, [key]: undefined }));
  };

  function submit(e) {
    e.preventDefault();
    const missing = {};
    if (!v.name.trim()) missing.name = "Enter your name.";
    if (!v.service.trim() && !v.message.trim()) missing.service = "Tell us the service, or write a message below.";
    setErrors(missing);
    if (Object.keys(missing).length) return;
    const [y, m, d] = v.date.split("-");
    const text = [
      `Hi ${brand}, I have an enquiry.`,
      `Name: ${v.name.trim()}`,
      v.service.trim() && `Service: ${v.service.trim()}`,
      d && `Preferred date: ${d}-${m}-${y}`,
      v.area.trim() && `Area: ${v.area.trim()}`,
      v.message.trim() && `Message: ${v.message.trim()}`,
    ]
      .filter(Boolean)
      .join("\n");
    window.open(whatsappHref(whatsapp, text), "_blank", "noopener,noreferrer");
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5" aria-label="WhatsApp enquiry">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" required error={errors.name}>
          <Input value={v.name} onChange={set("name")} autoComplete="name" maxLength={80} />
        </Field>
        <Field label="Service you need" error={errors.service}>
          <Input value={v.service} onChange={set("service")} maxLength={120} placeholder="e.g. Bridal makeup, facial, waxing" />
        </Field>
        <Field label="Preferred date" hint="Optional">
          <Input value={v.date} onChange={set("date")} type="date" />
        </Field>
        <Field label="Your area" hint="Optional">
          <Input value={v.area} onChange={set("area")} autoComplete="address-level2" maxLength={120} placeholder="e.g. Krishna Nagar" />
        </Field>
        <Field label="Message" hint="Optional" className="sm:col-span-2">
          <Textarea value={v.message} onChange={set("message")} rows={4} maxLength={600} />
        </Field>
      </div>
      <Button type="submit" size="lg" className="self-start">
        <WhatsAppIcon /> Send on WhatsApp
      </Button>
      <p className="text-[0.86rem] leading-relaxed text-muted">
        WhatsApp opens with your details already written. Press send there and we will reply to you.
      </p>
    </form>
  );
}

/** Reads ?topic= and passes it on (wrap in Suspense). */
export function ContactFormWithTopic(props) {
  const topic = (useSearchParams().get("topic") ?? "").slice(0, 120);
  return <ContactForm key={topic} {...props} initialMessage={topic ? `I am looking for: ${topic}` : ""} />;
}
