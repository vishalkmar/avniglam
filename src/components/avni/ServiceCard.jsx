import { ArrowUpRight, Clock } from "lucide-react";

import Link from "@/components/ui/SmartLink";
import { groupStyle } from "@/lib/catalogue/groups";
import { formatRupees } from "@/lib/format";
import { imageForService } from "@/lib/stockImages";
import { cn } from "@/lib/utils";

import { AnyImage } from "./AnyImage";
import { BookButton } from "./BookButton";
import { ServiceBadges } from "./Ornaments";

/** "Starting from ₹1,499" or a gentle fallback when the price is hidden. */
export function PriceTag({ service, className, large = false }) {
  const show = service.showPrice && service.priceFrom != null;
  return (
    <p className={cn("flex flex-col leading-tight", className)}>
      <span className="text-[0.75rem] text-muted">{show ? "Starting from" : "Price"}</span>
      <span className={cn("font-semibold text-primary tabular-nums", large ? "text-[2.1rem]" : "text-[1.2rem]")}>
        {show ? formatRupees(service.priceFrom) : "On request"}
      </span>
    </p>
  );
}

const ring =
  "transition-[box-shadow,transform] duration-500 motion-safe:hover:-translate-y-1.5 hover:shadow-[0_0_0_1.5px_var(--g),0_26px_50px_-24px_color-mix(in_oklab,var(--g)_60%,transparent)]";

/**
 * Service card in its group's own colour: photo, badges, name, short text, price, View details and Book.
 * `variant="poster"` is the tall photo card used in home page carousels.
 */
export function ServiceCard({ service, priority = false, className, variant = "card", sizes = "(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 300px" }) {
  const href = `/service/${service.slug}`;
  const photo = (
    <AnyImage
      asset={service.image}
      stock={imageForService(service)}
      sizes={sizes}
      priority={priority}
      className="transition-transform duration-[1.2s] ease-out motion-safe:group-hover:scale-[1.07]"
    />
  );
  const price = service.showPrice && service.priceFrom != null ? `From ${formatRupees(service.priceFrom)}` : "Price on request";

  if (variant === "poster")
    return (
      <article
        style={groupStyle(service.category?.group)}
        className={cn("group relative isolate flex aspect-[3/4.3] flex-col justify-end overflow-hidden rounded-[26px] bg-band text-white", ring, className)}
      >
        <span className="absolute inset-0 -z-10">{photo}</span>
        <span className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent_38%,color-mix(in_oklab,var(--g)_45%,#12040b)_92%)]" />
        <ServiceBadges service={service} className="absolute top-4 left-4" />
        <div className="flex flex-col gap-2 p-5">
          <p className="text-[0.82rem] text-white/85">{service.category?.name}</p>
          <h3 className="font-display text-[1.6rem] leading-[1.1] text-white">
            <Link href={href} className="after:absolute after:inset-0">
              {service.name}
            </Link>
          </h3>
          <p className="flex items-center gap-3 text-[0.9rem] text-white/90">
            <span className="font-semibold tabular-nums">{price}</span>
            {service.duration ? (
              <span className="inline-flex items-center gap-1">
                <Clock aria-hidden="true" className="size-3.5" /> {service.duration}
              </span>
            ) : null}
          </p>
          <BookButton service={service} variant="onBand" size="sm" icon={false} className="relative z-10 mt-2 w-full">
            Book now
          </BookButton>
        </div>
      </article>
    );

  return (
    <article
      data-reveal
      style={groupStyle(service.category?.group)}
      className={cn("group relative flex h-full flex-col rounded-[26px] bg-card p-[var(--card-pad-d,10px)] shadow-[0_0_0_1px_var(--card-ring,var(--hairline)),var(--card-shadow-d,var(--sh-sm))]", ring, className)}
    >
      <Link href={href} className="shine-hover relative block aspect-[4/3.3] overflow-hidden rounded-[18px]" tabIndex={-1} aria-hidden="true">
        {photo}
        <ServiceBadges service={service} className="absolute top-3 left-3" />
        {service.duration ? (
          <span className="absolute right-3 bottom-3 inline-flex h-7 items-center gap-1 rounded-full bg-white/92 px-2.5 text-[0.75rem] font-medium text-[#2b1822]">
            <Clock aria-hidden="true" className="size-3.5" /> {service.duration}
          </span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col gap-2 px-3 pt-4 pb-2.5">
        {service.category?.name ? <p className="text-[0.8rem] font-medium text-[var(--g)]">{service.category.name}</p> : null}
        <h3 className="font-display text-[1.3rem] leading-tight text-ink">
          <Link href={href} className="hover:text-[var(--g)]">
            {service.name}
          </Link>
        </h3>
        {service.summary ? <p className="line-clamp-2 text-[0.9rem] leading-relaxed text-muted">{service.summary}</p> : null}
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <PriceTag service={service} className="[&>span:last-child]:text-[var(--g)]" />
          <Link href={href} className="inline-flex items-center gap-1 text-[0.86rem] font-medium text-ink hover:text-[var(--g)]">
            View details <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <BookButton service={service} variant="group" size="sm" className="mt-2 w-full">
          Enquire / Book
        </BookButton>
      </div>
    </article>
  );
}
