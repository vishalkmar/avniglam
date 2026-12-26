import { Clock, Phone, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";

import { WhatsAppIcon } from "./icons";

/**
 * Thin blush strip above the header. Every item can be hidden from Admin > Settings > Top bar.
 * On phones only the message and the phone number stay visible.
 */
export function TopBar({ chrome }) {
  const { topbar, business, contact } = chrome;
  if (!topbar.enabled) return null;
  const hex = (v) => (/^#[0-9a-fA-F]{6}$/.test(v ?? "") ? v : undefined);
  const own = hex(topbar.bg) || hex(topbar.ink) ? { backgroundColor: hex(topbar.bg), color: hex(topbar.ink) } : undefined;
  const item = "inline-flex items-center gap-1.5 whitespace-nowrap";
  return (
    <div className={cn("bg-band text-[0.78rem] tracking-[0.02em] text-band-ink/85", topbar.showOnPhone === false && "hidden md:block")} style={own} data-testid="topbar">
      <div className="container-site flex min-h-9 items-center justify-between gap-4 py-1.5">
        <p className="flex min-w-0 items-center gap-2 truncate">
          <Sparkles aria-hidden="true" className="size-3.5 shrink-0 text-accent" strokeWidth={1.5} />
          <span className="truncate">{topbar.message}</span>
        </p>
        <ul className="flex shrink-0 items-center gap-x-5">
          {topbar.showHours && business.hours ? (
            <li className="hidden lg:block">
              <span className={item}>
                <Clock aria-hidden="true" className="size-3.5" strokeWidth={1.5} />
                {business.hours}
              </span>
            </li>
          ) : null}
          {contact.whatsappHref && topbar.showWhatsApp !== false ? (
            <li className="hidden sm:block">
              <a href={contact.whatsappHref} target="_blank" rel="noopener noreferrer" className={`${item} hover:text-band-ink`}>
                <WhatsAppIcon className="size-3.5" />
                WhatsApp
              </a>
            </li>
          ) : null}
          {topbar.showPhone && contact.phone ? (
            <li>
              <a href={contact.phoneHref} className={`${item} font-medium text-band-ink hover:underline`}>
                <Phone aria-hidden="true" className="size-3.5" strokeWidth={1.5} />
                <span className="hidden sm:inline">{contact.phone}</span>
                <span className="sm:hidden">Call</span>
              </a>
            </li>
          ) : null}
        </ul>
      </div>
    </div>
  );
}
