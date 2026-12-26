import Image from "next/image";

import { T } from "@/components/site/Texts";
import Link from "@/components/ui/SmartLink";
import { cn } from "@/lib/utils";

/**
 * Logo from Admin > Settings > Header. Falls back to an elegant serif wordmark when no image is uploaded.
 * `onDark` uses the dark-background logo (footer).
 */
export function Logo({ chrome, onDark = false, className, priority = false, size = "md" }) {
  const asset = onDark ? (chrome.logo.dark ?? null) : (chrome.logo.light ?? null);
  const text = chrome.header.logoText || chrome.business.name;
  const h = chrome.header;
  const logoPx = Number.isInteger(h.logoSize) && h.logoSize >= 12 ? h.logoSize : null;
  const own = logoPx || Number.isInteger(h.logoTracking) ? { ...(logoPx ? { fontSize: `${logoPx}px` } : {}), ...(Number.isInteger(h.logoTracking) ? { letterSpacing: `${h.logoTracking / 100}em` } : {}) } : undefined;
  return (
    <Link href="/" className={cn("inline-flex shrink-0 items-center", className)} aria-label={`${text} home`}>
      {asset ? (
        <Image
          src={asset.url}
          alt={asset.alt || chrome.business.name}
          width={asset.width ?? 200}
          height={asset.height ?? 60}
          priority={priority}
          sizes="200px"
          className="h-11 w-auto max-w-[200px] object-contain"
        />
      ) : (
        <span className="flex flex-col items-start leading-none">
          <span
            className={cn(
              "font-display font-medium tracking-[0.16em] whitespace-nowrap uppercase",
              size === "lg" ? "text-[2.4rem]" : "text-[1.35rem] sm:text-[1.6rem]",
              onDark ? "text-band-ink" : "text-primary",
            )}
            style={own}
          >
            {text}
          </span>
          {h.showTagline === false ? null : (
            <span
            className={cn(
              "mt-1 flex items-center gap-2 text-[0.5625rem] font-medium tracking-[0.42em] uppercase",
              onDark ? "text-band-ink/70" : "text-accent-text",
            )}
          >
            <span aria-hidden="true" className="h-px w-4 bg-current opacity-60" />
            <T k="header.tagline" />
            </span>
          )}
        </span>
      )}
    </Link>
  );
}
