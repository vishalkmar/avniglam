import { Gift, Star } from "lucide-react";

import { T } from "@/components/site/Texts";
import { cn } from "@/lib/utils";

/** Small lotus between two gold rules. */
export function LotusRule({ className }) {
  return (
    <div aria-hidden="true" data-ornament className={cn("flex items-center gap-4 text-accent", className)}>
      <span className="h-px w-16 bg-[linear-gradient(90deg,transparent,currentColor)]" />
      <svg viewBox="0 0 48 28" className="h-6 w-10" fill="none" stroke="currentColor" strokeWidth="1.2">
        <path d="M24 26c-7-5-9-14 0-24 9 10 7 19 0 24Z" />
        <path d="M24 26C13 26 8 18 9 8c8 2 13 9 15 18Zm0 0c11 0 16-8 15-18-8 2-13 9-15 18Z" />
        <path d="M24 26C12 28 4 24 1 16c6-1 10 0 13 3m10 7c12 2 20-2 23-10-6-1-10 0-13 3" />
      </svg>
      <span className="h-px w-16 bg-[linear-gradient(90deg,currentColor,transparent)]" />
    </div>
  );
}

/** Round seal with text running around it. The text is decorative; say it elsewhere too. */
export function RoundSeal({ text, className, children }) {
  const id = `seal-${text.replace(/[^a-z]/gi, "").slice(0, 12)}`;
  return (
    <span aria-hidden="true" className={cn("relative inline-flex size-32 items-center justify-center rounded-full bg-primary text-primary-ink shadow-lg", className)}>
      <svg viewBox="0 0 120 120" className="spin-badge absolute inset-1.5">
        <defs>
          <path id={id} d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" />
        </defs>
        <text fill="currentColor" fontSize="10.2" letterSpacing="2.1" className="uppercase">
          <textPath href={`#${id}`} textLength="284">
            {text}
          </textPath>
        </text>
      </svg>
      <span className="absolute inset-[26px] rounded-full border border-current opacity-40" />
      {children}
    </span>
  );
}

/** "Popular", "Package" and the service's own badge text, set in Admin > Services. */
export function ServiceBadges({ service, className }) {
  if (!service.featured && !service.isPackage && !service.badge) return null;
  const base = "inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[0.72rem] font-semibold shadow-sm";
  return (
    <span className={cn("flex flex-wrap gap-1.5", className)}>
      {service.isPackage ? (
        <span className={cn(base, "bg-band text-band-ink")}>
          <Gift aria-hidden="true" className="size-3.5" /> <T k="card.package" />
        </span>
      ) : null}
      {service.featured ? (
        <span className={cn(base, "bg-[#FFE9B8] text-[#5A3A00]")}>
          <Star aria-hidden="true" className="size-3.5 fill-current" /> <T k="card.popular" />
        </span>
      ) : null}
      {service.badge ? <span className={cn(base, "bg-card text-primary")}>{service.badge}</span> : null}
    </span>
  );
}
