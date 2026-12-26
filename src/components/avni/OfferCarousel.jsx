"use client";

import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import Image from "next/image";
import { useEffect, useState } from "react";

import { useT } from "@/components/site/Texts";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

import { Accent } from "./Title";

/** Offer banners (Admin > Pages > Home > Offers): the centre card is full size, its neighbours peek in. */
export function OfferCarousel({ items, label }) {
  const t = useT();
  const reduce = useReducedMotion();
  const [ref, embla] = useEmblaCarousel(
    { loop: items.length > 2, align: "center" },
    items.length > 1 && !reduce ? [Autoplay({ delay: 5500, stopOnMouseEnter: true, stopOnInteraction: true })] : [],
  );
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!embla) return undefined;
    const on = () => setIndex(embla.selectedScrollSnap());
    embla.on("select", on);
    on();
    return () => embla.off("select", on);
  }, [embla]);
  const arrow = "inline-flex size-12 items-center justify-center rounded-full bg-card text-primary shadow-md transition hover:bg-primary hover:text-primary-ink";
  return (
    <div role="region" aria-roledescription="carousel" aria-label={label} className="flex flex-col gap-7">
      <div ref={ref} className="overflow-hidden py-4">
        <ul className="flex">
          {items.map((o, i) => (
            <li key={i} className="min-w-0 shrink-0 grow-0 basis-[90%] px-2 sm:px-3 lg:basis-[68%]">
              <article
                style={{ "--g": o.tint, "--g-soft": o.soft }}
                className={cn(
                  "relative isolate grid h-full overflow-hidden rounded-[34px] bg-[var(--g)] text-white transition-[scale,opacity] duration-700 sm:grid-cols-[1.1fr_0.9fr]",
                  i !== index && "lg:scale-[0.93] lg:opacity-60",
                )}
              >
                <div className="order-2 flex flex-col items-start gap-4 p-7 sm:order-1 sm:p-10 lg:p-12">
                  {o.badge ? <span className="rounded-full bg-[#FFE9B8] px-3.5 py-1.5 text-[0.82rem] font-semibold text-[#5A3A00]">{o.badge}</span> : null}
                  <h3 className="font-display text-[clamp(1.8rem,1.2rem+2.2vw,3rem)] leading-[1.06] text-white">
                    <Accent text={o.title} className="text-[#FFE0B0]" />
                  </h3>
                  {o.text ? <p className="max-w-md text-[1rem] leading-relaxed text-white/90">{o.text}</p> : null}
                  {o.price ? <p className="text-[1.35rem] font-semibold tabular-nums">{o.price}</p> : null}
                  {o.cta.text && o.cta.href ? (
                    <Button href={o.cta.href} variant="onBand" className="mt-auto" tabIndex={i === index ? 0 : -1}>
                      {o.cta.text}
                    </Button>
                  ) : null}
                </div>
                <div className="relative order-1 min-h-[260px] sm:order-2 sm:min-h-[400px]">
                  <Image src={o.image.src} alt={o.image.alt} fill sizes="(max-width: 640px) 90vw, 34vw" className="object-cover object-[50%_25%] sm:rounded-l-[200px]" />
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
      {items.length > 1 ? (
        <div className="flex items-center justify-center gap-5">
          <button type="button" className={arrow} onClick={() => embla?.scrollPrev()} aria-label={t("a11y.previous")}>
            <ArrowLeft aria-hidden="true" className="size-5" />
          </button>
          <p className="min-w-14 text-center text-muted tabular-nums" aria-live="polite">
            {index + 1} of {items.length}
          </p>
          <button type="button" className={arrow} onClick={() => embla?.scrollNext()} aria-label={t("a11y.next")}>
            <ArrowRight aria-hidden="true" className="size-5" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
