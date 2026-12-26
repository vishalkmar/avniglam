import { Phone } from "lucide-react";

import { getT } from "@/lib/texts/server";

import { WhatsAppIcon } from "./icons";

/**
 * Floating WhatsApp button (all screens) and Call button (phones). Each can be switched off in
 * Admin > Settings > Header; WhatsApp needs a number in Business details.
 */
export async function FloatingContact({ chrome }) {
  const t = await getT();
  const { header, contact } = chrome;
  const hex = (v) => (/^#[0-9a-fA-F]{6}$/.test(v ?? "") ? v : undefined);
  const left = header.floatingSide === "left";
  const own = hex(header.floatingBg) || hex(header.floatingInk) ? { backgroundColor: hex(header.floatingBg), color: hex(header.floatingInk) } : undefined;
  const call = header.floatingCall && contact.phone;
  const wa = header.floatingWhatsApp && contact.whatsappHref;
  if (!call && !wa) return null;
  return (
    <div className={left ? "fixed bottom-4 left-4 z-40 flex flex-col items-start gap-3 md:bottom-6 md:left-6" : "fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3 md:right-6 md:bottom-6"} data-testid="floating-contact">
      {call ? (
        <a
          href={contact.phoneHref}
          className="inline-flex size-12 items-center justify-center rounded-full bg-card text-primary shadow-[0_12px_28px_-12px_rgb(60_20_30/0.55)] ring-1 ring-hairline md:hidden"
          aria-label={`Call ${contact.phone}`}
        >
          <Phone aria-hidden="true" className="size-5" strokeWidth={1.6} />
        </a>
      ) : null}
      {wa ? (
        <a
          href={contact.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative inline-flex h-14 items-center gap-2 rounded-full bg-primary pr-5 pl-4 text-[0.9rem] font-medium text-primary-ink shadow-[0_16px_32px_-14px_rgb(60_20_30/0.7)] transition-transform motion-safe:hover:-translate-y-0.5"
          style={own}
          aria-label={t("btn.enquireWhatsapp")}
        >
          <span aria-hidden="true" className="absolute inset-0 rounded-full bg-primary motion-safe:animate-[wa-ping_2.6s_ease-out_infinite]" style={own?.backgroundColor ? { backgroundColor: own.backgroundColor } : undefined} />
          <WhatsAppIcon className="relative size-6" />
          {header.floatingLabel === false ? null : <span className="relative hidden sm:inline">{t("btn.bookWhatsapp")}</span>}
        </a>
      ) : null}
    </div>
  );
}
