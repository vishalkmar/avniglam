import { ArrowUpRight, Clock } from "lucide-react";

import { T } from "@/components/site/Texts";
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
      <span className="text-[0.75rem] text-muted">{show ? <T k="card.startingFrom" /> : <T k="card.price" />}</span>
      <span className={cn("font-semibold text-primary tabular-nums", large ? "text-[2.1rem]" : "text-[1.2rem]")}>
        {show ? formatRupees(service.priceFrom) : <T k="card.onRequest" />}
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
export function ServiceCard({ service, priority = false, className, variant = "card", sizes = "(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 300px", labels = {} }) {
  const href = `/service/${service.slug}`;
  const photo = (
    <AnyImage
      asset={service.image}
      stock={imageForService(service)}
      sizes={sizes}
      priority={priority}
      className="card-zoom object-[var(--card-fit,cover)] transition-transform duration-[1.2s] ease-out motion-safe:group-hover:scale-[1.07]"
    />
  );
  const price = service.showPrice && service.priceFrom != null ? <T k="card.from" vars={{ price: formatRupees(service.priceFrom) }} /> : <T k="card.priceOnRequest" />;

  if (variant === "poster")
    return (
      <article
        style={groupStyle(service.category?.group)}
        className={cn("card-lift group relative isolate flex aspect-[var(--card-ratio,3/4.3)] flex-col justify-end overflow-hidden rounded-[var(--card-radius,26px)] bg-band text-white", ring, className)}
      >
        <span className="absolute inset-0 -z-10">{photo}</span>
        <span className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent_38%,color-mix(in_oklab,var(--g)_45%,#12040b)_92%)]" />
        <span data-card-part="badges">
          <ServiceBadges service={service} className="absolute top-4 left-4" />
        </span>
        <div className="flex flex-col gap-2 p-5">
          <p data-card-part="category" className="text-[0.82rem] text-white/85">
            {service.category?.name}
          </p>
          <h3 className="font-display text-[1.6rem] leading-[1.1] text-white">
            <Link href={href} className="after:absolute after:inset-0">
              {service.name}
            </Link>
          </h3>
          <p className="flex items-center gap-3 text-[0.9rem] text-white/90">
            <span data-card-part="price" className="font-semibold tabular-nums">
              {price}
            </span>
            {service.duration ? (
              <span data-card-part="duration" className="inline-flex items-center gap-1">
                <Clock aria-hidden="true" className="size-3.5" /> {service.duration}
              </span>
            ) : null}
          </p>
          <span data-card-part="book" className="relative z-10 mt-2">
            <BookButton service={service} variant="onBand" size="sm" icon={false} className="w-full">
              {labels.book || <T k="btn.bookNow" />}
            </BookButton>
          </span>
        </div>
      </article>
    );

  return (
    <article
      data-reveal
      style={groupStyle(service.category?.group)}
      className={cn("card-lift group relative flex h-full flex-col rounded-[var(--card-radius,26px)] bg-[var(--card-bg,var(--c-card))] p-[var(--card-pad-d,10px)] text-[var(--card-ink,var(--c-ink))] shadow-[0_0_0_1px_var(--card-ring,var(--hairline)),var(--card-shadow-d,var(--sh-sm))]", ring, className)}
    >
      <Link href={href} className="shine-hover relative block aspect-[var(--card-ratio,4/3.3)] overflow-hidden rounded-[calc(var(--card-radius,26px)-8px)]" tabIndex={-1} aria-hidden="true">
        {photo}
        <span data-card-part="badges">
          <ServiceBadges service={service} className="absolute top-3 left-3" />
        </span>
        {service.duration ? (
          <span data-card-part="duration" className="absolute right-3 bottom-3 inline-flex h-7 items-center gap-1 rounded-full bg-white/92 px-2.5 text-[0.75rem] font-medium text-[#2b1822]">
            <Clock aria-hidden="true" className="size-3.5" /> {service.duration}
          </span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col gap-2 px-3 pt-4 pb-2.5">
        {service.category?.name ? (
          <p data-card-part="category" className="text-[0.8rem] font-medium text-[var(--g)]">
            {service.category.name}
          </p>
        ) : null}
        <h3 className="font-display text-[1.3rem] leading-tight text-[var(--card-ink,var(--c-ink))]">
          <Link href={href} className="hover:text-[var(--g)]">
            {service.name}
          </Link>
        </h3>
        {service.summary ? (
          <p data-card-part="summary" className="line-clamp-2 text-[0.9rem] leading-relaxed text-muted">
            {service.summary}
          </p>
        ) : null}
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span data-card-part="price">
            <PriceTag service={service} className="[&>span:last-child]:text-[var(--g)]" />
          </span>
          <Link data-card-part="details" href={href} className="inline-flex items-center gap-1 text-[0.86rem] font-medium hover:text-[var(--g)]">
            {labels.details || <T k="card.viewDetails" />} <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <span data-card-part="book" className="mt-2">
          <BookButton service={service} variant="group" size="sm" className="w-full">
            {labels.book || <T k="card.enquireBook" />}
          </BookButton>
        </span>
      </div>
    </article>
  );
}
