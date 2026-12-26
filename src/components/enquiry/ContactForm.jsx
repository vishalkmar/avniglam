"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { WhatsAppIcon } from "@/components/site/icons";
import { useT } from "@/components/site/Texts";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { FORM_FIELDS_DEFAULT } from "@/lib/sections/contact-fields";
import { whatsappHref } from "@/lib/whatsapp";

/**
 * The only form on the site. Nothing is sent to our server: the button opens WhatsApp with the details
 * written out as a message, and the visitor presses send there. `?topic=` (from search) fills the message.
 */
export function ContactForm({
  whatsapp,
  brand,
  initialMessage = "",
  fields = FORM_FIELDS_DEFAULT,
  closing = "",
}) {
  const t = useT();
  const [v, setV] = useState({ name: "", service: "", date: "", area: "", message: initialMessage });
  const [errors, setErrors] = useState({});
  // The name always shows (the message is addressed to someone); the rest follow the page settings.
  const shown = fields.filter((f) => f.show || f.key === "name");
  const set = (key) => (e) => {
    setV((s) => ({ ...s, [key]: e.target.value }));
    setErrors((s) => ({ ...s, [key]: undefined }));
  };

  function submit(e) {
    e.preventDefault();
    const missing = {};
    const on = (k) => shown.some((f) => f.key === k);
    for (const f of shown)
      if (f.required && !v[f.key].trim())
        missing[f.key] = f.key === "name" ? t("form.nameMissing") : t("form.fieldMissing");
    if (!v.name.trim()) missing.name = t("form.nameMissing");
    // With neither marked "must be filled", one of service or message is still needed to know what to book.
    const looseService = on("service") && !shown.find((f) => f.key === "service").required;
    const looseMessage = !on("message") || !shown.find((f) => f.key === "message").required;
    if (looseService && looseMessage && !v.service.trim() && !v.message.trim())
      missing.service = t("form.serviceMissing");
    setErrors(missing);
    if (Object.keys(missing).length) return;
    const [y, m, d] = v.date.split("-");
    const text = [
      t("form.hello", { brand }),
      `${t("form.name")}: ${v.name.trim()}`,
      v.service.trim() && `${t("form.service")}: ${v.service.trim()}`,
      d && `${t("form.date")}: ${d}-${m}-${y}`,
      v.area.trim() && `${t("form.area")}: ${v.area.trim()}`,
      v.message.trim() && `${t("form.message")}: ${v.message.trim()}`,
      closing.trim(),
    ]
      .filter(Boolean)
      .join("\n");
    window.open(whatsappHref(whatsapp, text), "_blank", "noopener,noreferrer");
  }

  const INPUTS = {
    name: (req) => (
      <Field key="name" label={t("form.name")} required={req} error={errors.name}>
        <Input value={v.name} onChange={set("name")} autoComplete="name" maxLength={80} />
      </Field>
    ),
    service: (req) => (
      <Field key="service" label={t("form.service")} required={req} error={errors.service}>
        <Input
          value={v.service}
          onChange={set("service")}
          maxLength={120}
          placeholder={t("form.servicePlaceholder")}
        />
      </Field>
    ),
    date: (req) => (
      <Field
        key="date"
        label={t("form.date")}
        required={req}
        hint={req ? undefined : t("form.optional")}
        error={errors.date}
      >
        <Input value={v.date} onChange={set("date")} type="date" />
      </Field>
    ),
    area: (req) => (
      <Field
        key="area"
        label={t("form.area")}
        required={req}
        hint={req ? undefined : t("form.optional")}
        error={errors.area}
      >
        <Input
          value={v.area}
          onChange={set("area")}
          autoComplete="address-level2"
          maxLength={120}
          placeholder={t("form.areaPlaceholder")}
        />
      </Field>
    ),
    message: (req) => (
      <Field
        key="message"
        label={t("form.message")}
        required={req}
        hint={req ? undefined : t("form.optional")}
        error={errors.message}
        className="sm:col-span-2"
      >
        <Textarea value={v.message} onChange={set("message")} rows={4} maxLength={600} />
      </Field>
    ),
  };

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5" aria-label="WhatsApp enquiry">
      <div className="grid gap-4 sm:grid-cols-2">
        {shown.map((f) => INPUTS[f.key](f.required || f.key === "name"))}
      </div>
      <Button type="submit" size="lg" className="self-start">
        <WhatsAppIcon /> {t("form.send")}
      </Button>
      <p className="text-[0.86rem] leading-relaxed text-muted">{t("form.note")}</p>
    </form>
  );
}

/** Reads ?topic= and passes it on (wrap in Suspense). */
export function ContactFormWithTopic(props) {
  const topic = (useSearchParams().get("topic") ?? "").slice(0, 120);
  return <ContactForm key={topic} {...props} initialMessage={topic ? `I am looking for: ${topic}` : ""} />;
}
