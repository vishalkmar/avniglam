"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

/**
 * Steps scroll past while one framed photo stays in view and cross-fades to the current step.
 * On phones each step simply shows its own photo.
 */
export function ScrollStory({ steps }) {
  const [active, setActive] = useState(0);
  const refs = useRef([]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number(e.target.dataset.step));
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    for (const el of refs.current) if (el) io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div className="grid gap-12 md:grid-cols-2 lg:gap-24">
      <div className="hidden md:block">
        <div className="sticky top-[calc(var(--header-h)+6vh)] mx-auto aspect-[3/4] max-h-[76vh] max-w-[480px] overflow-hidden arch shadow-lg frame-gold">
          {steps.map((s, i) => (
            <Image
              key={i}
              src={s.image.src}
              alt={i === active ? s.image.alt : ""}
              fill
              sizes="480px"
              className={cn(
                "object-cover transition-[opacity,scale] duration-[900ms] ease-out",
                i === active ? "scale-100 opacity-100" : "scale-110 opacity-0",
              )}
            />
          ))}
        </div>
      </div>
      <ol className="flex flex-col gap-14 md:gap-0">
        {steps.map((s, i) => (
          <li
            key={i}
            data-step={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className="flex flex-col justify-center gap-4 md:min-h-[64vh]"
          >
            <span className="relative block aspect-[4/5] overflow-hidden arch frame-gold md:hidden">
              <Image src={s.image.src} alt={s.image.alt} fill sizes="92vw" className="object-cover" />
            </span>
            {s.when ? (
              <p className="inline-flex self-start rounded-full bg-[#FFE9B8] px-4 py-1.5 text-[0.88rem] font-semibold text-[#5A3A00]">{s.when}</p>
            ) : null}
            <h3 className="font-display text-[clamp(1.8rem,1.3rem+2vw,3rem)] leading-tight text-white">{s.title}</h3>
            <p className="max-w-md text-[1.1rem] leading-relaxed text-white/90">{s.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
