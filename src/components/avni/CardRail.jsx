"use client";

import AutoScroll from "embla-carousel-auto-scroll";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Children, useCallback, useEffect, useState } from "react";

import { useT } from "@/components/site/Texts";
import { cn } from "@/lib/utils";

/**
 * Horizontal card carousel (embla): swipe on touch, arrows on desktop, keyboard reachable.
 * Cards are rendered on the server and passed in as children. With `autoScroll` the row glides on without
 * end, pauses under the mouse, on keyboard focus and off screen, and stays still for reduced motion.
 */
/** Theme > Motion > carousel speed (CSS variable from the theme), read once when the rail mounts. */
function themeSpeed() {
  if (typeof window === "undefined") return 0.9;
  const v = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--carousel-speed"));
  return Number.isFinite(v) && v > 0 && v < 5 ? v : 0.9;
}

export function CardRail({ children, label, className, slideClassName = "basis-[82%] sm:basis-[46%] lg:basis-[31.5%] xl:basis-[24%]", controls = true, autoScroll = false, speed }) {
  const t = useT();
  const [plugins] = useState(() =>
    autoScroll ? [AutoScroll({ speed: { slow: 0.5, normal: 0.9, fast: 1.6 }[speed] ?? themeSpeed(), startDelay: 0, playOnInit: false, stopOnInteraction: false, stopOnMouseEnter: true, stopOnFocusIn: true })] : [],
  );
  const [ref, embla] = useEmblaCarousel(
    autoScroll ? { align: "start", loop: true, dragFree: true } : { align: "start", containScroll: "trimSnaps", dragFree: false },
    plugins,
  );
  const [state, setState] = useState({ prev: false, next: false, progress: 0 });

  useEffect(() => {
    const auto = autoScroll && embla?.plugins().autoScroll;
    if (!auto || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const root = embla.rootNode();
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) auto.stop();
      else if (!root.matches(":hover")) auto.play(0);
    });
    io.observe(root);
    return () => io.disconnect();
  }, [embla, autoScroll]);

  useEffect(() => {
    if (!embla || autoScroll) return undefined;
    const update = () =>
      setState({ prev: embla.canScrollPrev(), next: embla.canScrollNext(), progress: Math.max(0, Math.min(1, embla.scrollProgress())) });
    embla.on("select", update).on("reInit", update).on("scroll", update);
    update();
    return () => embla.off("select", update).off("reInit", update).off("scroll", update);
  }, [embla, autoScroll]);

  const prev = useCallback(() => embla?.scrollPrev(), [embla]);
  const next = useCallback(() => embla?.scrollNext(), [embla]);
  const btn =
    "inline-flex size-12 items-center justify-center rounded-full bg-card text-primary shadow-[0_0_0_1px_var(--hairline),var(--sh-sm)] transition hover:bg-blush disabled:opacity-35";

  return (
    <div className={cn("flex flex-col gap-6", className)} role="region" aria-roledescription="carousel" aria-label={label}>
      <div ref={ref} className="-mx-2 overflow-hidden px-2 py-3">
        <div className="-ml-5 flex touch-pan-y">
          {Children.map(children, (child, i) => (
            <div key={i} className={cn("rail-slide min-w-0 shrink-0 grow-0 pl-5", slideClassName)}>
              {child}
            </div>
          ))}
        </div>
      </div>
      {controls ? (
        <div className="flex items-center gap-5">
          <div className="relative h-px flex-1 bg-line">
            <span hidden={autoScroll} className="absolute inset-y-[-1px] left-0 h-[3px] rounded-full bg-accent transition-[width] duration-300" style={{ width: `${Math.max(8, state.progress * 100)}%` }} />
          </div>
          <div className="flex gap-2">
            <button type="button" className={btn} onClick={prev} disabled={!autoScroll && !state.prev} aria-label={t("a11y.previous")}>
              <ArrowLeft aria-hidden="true" className="size-5" strokeWidth={1.5} />
            </button>
            <button type="button" className={btn} onClick={next} disabled={!autoScroll && !state.next} aria-label={t("a11y.next")}>
              <ArrowRight aria-hidden="true" className="size-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
