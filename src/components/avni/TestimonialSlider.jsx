"use client";

import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";
import { useEffect, useState } from "react";

import { useT } from "@/components/site/Texts";

/** Testimonials as a calm, swipeable slider. Content comes from Admin > Testimonials. */
export function TestimonialSlider({ items }) {
  const t = useT();
  const [ref, embla] = useEmblaCarousel({ align: "start", loop: items.length > 2 });
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!embla) return undefined;
    const on = () => setIndex(embla.selectedScrollSnap());
    embla.on("select", on);
    on();
    return () => embla.off("select", on);
  }, [embla]);
  const btn =
    "inline-flex size-12 items-center justify-center rounded-full ring-1 ring-[color-mix(in_oklab,var(--c-primary)_25%,transparent)] text-primary transition hover:bg-blush";
  return (
    <div className="flex flex-col gap-8" role="region" aria-roledescription="carousel" aria-label="Client testimonials">
      <div ref={ref} className="overflow-hidden">
        <ul className="-ml-6 flex">
          {items.map((t) => (
            <li key={t.id} className="min-w-0 shrink-0 grow-0 basis-full pl-6 md:basis-1/2 xl:basis-1/3">
              <figure className="flex h-full flex-col gap-6 rounded-[var(--card-radius,var(--r-card))] bg-[var(--card-bg,var(--c-card))] p-8 text-[var(--card-ink,var(--c-ink))] shadow-[0_0_0_1px_var(--card-ring,var(--hairline)),var(--card-shadow-d,var(--sh-sm))]">
                <Quote aria-hidden="true" className="size-8 text-accent" strokeWidth={1.2} />
                <blockquote className="flex-1 font-display text-[1.35rem] leading-snug italic">“{t.quote}”</blockquote>
                <figcaption className="flex items-center gap-3 border-t border-line pt-5">
                  <span aria-hidden="true" className="inline-flex size-11 items-center justify-center rounded-full bg-blush font-display text-lg text-primary">
                    {t.name.charAt(0)}
                  </span>
                  <span className="flex flex-col leading-tight">
                    <span className="font-medium text-ink">{t.name}</span>
                    <span className="text-[0.82rem] text-muted">{[t.company, t.role, t.city].filter(Boolean).join(" · ")}</span>
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
      {items.length > 1 ? (
        <div className="flex items-center justify-between gap-4">
          <p className="font-display text-muted italic tabular-nums">
            {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
          </p>
          <div className="flex gap-2">
            <button type="button" className={btn} onClick={() => embla?.scrollPrev()} aria-label={t("a11y.previous")}>
              <ArrowLeft aria-hidden="true" className="size-5" strokeWidth={1.5} />
            </button>
            <button type="button" className={btn} onClick={() => embla?.scrollNext()} aria-label={t("a11y.next")}>
              <ArrowRight aria-hidden="true" className="size-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
