"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

import { useT } from "../site/Texts";
import { RoundSeal } from "./Ornaments";
import { Accent, plainTitle } from "./Title";

const Petals3D = dynamic(() => import("./Petals3D").then((m) => m.Petals3D), { ssr: false });
const DELAY = 6500;

/** Loads the 3D petals only on wide screens, after the page is idle, and never with reduced motion. */
function useShow3d(enabled) {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (!enabled || !window.matchMedia("(min-width: 1024px)").matches) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    // Theme > Decoration can switch the petals off.
    if (getComputedStyle(document.documentElement).getPropertyValue("--decor-petals").trim() === "0") return undefined;
    const id = setTimeout(() => setOk(true), 3500);
    return () => clearTimeout(id);
  }, [enabled]);
  return ok;
}

/**
 * Hero carousel: a wine-coloured stage with a gold arch frame. Photos cross-fade, the text rises in.
 * Slides come from Admin > Pages > Home. The headline on show is always the page's one H1.
 */
export function HeroCarousel({ slides, autoplay = true, show3d = true, trust, badge = { text: "Beauty at home · Bridal · Skin · Hair · ", center: "Avni" }, showInset = true }) {
  const t = useT();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(autoplay);
  const hold = useRef(false);
  const touch = useRef(null);
  const petals = useShow3d(show3d);
  const n = slides.length;
  const go = (i) => setIndex((i + n) % n);

  useEffect(() => {
    if (!playing || n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const id = setInterval(() => {
      if (!hold.current && !document.hidden) setIndex((i) => (i + 1) % n);
    }, DELAY);
    return () => clearInterval(id);
  }, [playing, n, index]);

  const s = slides[index];
  const inset = slides[(index + 1) % n];
  const round =
    "inline-flex size-11 items-center justify-center rounded-full text-white ring-1 ring-white/45 transition-colors hover:bg-white hover:text-primary";

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-roledescription="carousel"
        aria-label="Highlights"
        className="relative isolate overflow-hidden bg-primary text-white"
        onMouseEnter={() => (hold.current = true)}
        onMouseLeave={() => (hold.current = false)}
        onFocus={() => (hold.current = true)}
        onBlur={() => (hold.current = false)}
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - (touch.current ?? 0);
          if (Math.abs(dx) > 60) go(index + (dx < 0 ? 1 : -1));
        }}
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-20 bg-[radial-gradient(60%_80%_at_78%_45%,color-mix(in_oklab,var(--c-primary)_70%,#ff9a7a),transparent_70%),linear-gradient(120deg,var(--c-band),var(--c-primary)_60%)]"
        />

        <div className="container-site grid items-center gap-8 pt-8 pb-16 md:grid-cols-[1.05fr_0.95fr] md:gap-12 md:pt-12 md:pb-24 lg:min-h-[min(84svh,800px)]">
          {/* Photo */}
          <div className="relative isolate order-1 mx-auto w-full max-w-[330px] md:order-2 md:max-w-[460px]">
            {/* Fine gold arch lines that echo the frame; they stay beside the photo, never behind text. */}
            <span aria-hidden="true" data-ornament className="absolute -inset-4 -z-10 hidden border border-[#FFD9A0]/45 arch md:block" />
            <span aria-hidden="true" data-ornament className="absolute -inset-8 -z-10 hidden border border-[#FFD9A0]/20 arch md:block" />
            <div className="relative aspect-[4/5] overflow-hidden arch shadow-[0_40px_80px_-30px_rgb(0_0_0/0.7)] frame-gold">
              {slides.map((x, i) => (
                <Image
                  key={i}
                  src={x.image.src}
                  alt={i === index ? x.image.alt : ""}
                  fill
                  priority={i === 0}
                  loading={i === 0 ? undefined : "lazy"}
                  sizes="(max-width: 768px) 330px, 460px"
                  className={cn(
                    "object-cover object-[50%_25%] transition-[opacity,scale] duration-[1100ms] ease-out",
                    i === index ? "scale-100 opacity-100" : "scale-110 opacity-0",
                  )}
                />
              ))}
            </div>
            {n > 1 && showInset ? (
              <button
                type="button"
                onClick={() => go(index + 1)}
                aria-label={`Next: ${plainTitle(inset.title)}`}
                className="absolute -bottom-6 -left-6 size-28 overflow-hidden rounded-full border-4 border-[#FFD9A0] shadow-lg transition-transform motion-safe:hover:scale-105 md:-left-16 md:size-40"
              >
                <Image key={inset.image.src} src={inset.image.src} alt="" fill sizes="160px" className="object-cover object-[50%_20%]" />
              </button>
            ) : null}
            {badge?.text ? (
              <RoundSeal text={badge.text} className="absolute -top-2 -right-3 size-24 bg-[#FFE9B8] text-[#7A1038] md:top-6 md:-right-10 md:size-32">
                {badge.center ? <span className="font-script text-[1.5rem] md:text-[2rem]">{badge.center}</span> : null}
              </RoundSeal>
            ) : null}
          </div>

          {/* Text */}
          <div className="order-2 flex min-h-[330px] flex-col justify-center md:order-1 md:min-h-[460px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={index}
                className="flex max-w-[620px] flex-col items-start gap-5"
                initial="hide"
                animate="show"
                exit="hide"
                variants={{ show: { transition: { staggerChildren: 0.07 } } }}
              >
                {s.eyebrow && !s.el?.eyebrow.hidden ? (
                  <motion.p variants={rise} className="font-script text-[2.1rem] leading-none text-[#FFD9A0] md:text-[2.7rem]" style={s.el?.eyebrow.style}>
                    {s.eyebrow}
                  </motion.p>
                ) : null}
                <motion.h1 variants={rise} className={cn("text-display text-white", s.el?.title.hidden && "sr-only")} style={s.el?.title.style}>
                  <Accent text={s.title} className="text-[#FFD9A0]" />
                </motion.h1>
                {s.text && !s.el?.text.hidden ? (
                  <motion.p variants={rise} className="max-w-[520px] text-[1.06rem] leading-relaxed text-white/90 md:text-[1.15rem]" style={s.el?.text.style}>
                    {s.text}
                  </motion.p>
                ) : null}
                <motion.div variants={rise} className="mt-2 flex flex-wrap gap-3">
                  {s.primaryCta?.text && s.primaryCta?.href && !s.el?.primary.hidden ? (
                    <Button href={s.primaryCta.href} size="lg" variant="onBand" style={s.el?.primary.style}>
                      {s.primaryCta.text}
                    </Button>
                  ) : null}
                  {s.secondaryCta?.text && s.secondaryCta?.href && !s.el?.secondary.hidden ? (
                    <Button href={s.secondaryCta.href} size="lg" variant="onBandOutline" style={s.el?.secondary.style}>
                      {s.secondaryCta.text}
                    </Button>
                  ) : null}
                </motion.div>
              </motion.div>
            </AnimatePresence>

            {n > 1 ? (
              <div className="mt-9 flex items-center gap-3">
                <button type="button" className={round} onClick={() => go(index - 1)} aria-label={t("a11y.previous")}>
                  <ChevronLeft aria-hidden="true" className="size-5" />
                </button>
                <button type="button" className={round} onClick={() => go(index + 1)} aria-label={t("a11y.next")}>
                  <ChevronRight aria-hidden="true" className="size-5" />
                </button>
                <div className="flex gap-1.5 px-2">
                  {slides.map((x, i) => (
                    <button
                      key={i}
                      type="button"
                      aria-label={`Slide ${i + 1}: ${plainTitle(x.title)}`}
                      aria-current={i === index ? "true" : undefined}
                      onClick={() => go(i)}
                      className="flex h-11 items-center"
                    >
                      <span className={cn("block h-1.5 rounded-full transition-all duration-500", i === index ? "w-10 bg-[#FFD9A0]" : "w-4 bg-white/45")} />
                    </button>
                  ))}
                </div>
                {autoplay ? (
                  <button type="button" className={round} onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause slides" : "Play slides"}>
                    {playing ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        {petals ? <Petals3D className="pointer-events-none absolute inset-0 z-10" /> : null}
        {trust}
      </section>
    </MotionConfig>
  );
}

const rise = {
  hide: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.2, 0.7, 0.2, 1] } },
};
