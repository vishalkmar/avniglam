"use client";

import { ArrowUpRight, Clock } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import Image from "next/image";
import { useState } from "react";

import Link from "@/components/ui/SmartLink";
import { formatRupees } from "@/lib/format";
import { cn } from "@/lib/utils";


/**
 * Six groups as tabs; the panel takes the group's colour and shows its photos and a price menu.
 * @param {{ groups: { key, name, text, tint, soft, href, images: {src,alt}[], services: object[] }[] }} props
 */
export function GroupShowcase({ groups }) {
  const [active, setActive] = useState(0);
  const g = groups[active];
  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-col gap-6">
        <div className="-mx-4 overflow-x-auto px-4 no-scrollbar">
          <div role="tablist" aria-label="Service groups" className="flex w-max gap-2 lg:w-auto lg:justify-center">
            {groups.map((x, i) => (
              <button
                key={x.key}
                id={`gs-tab-${x.key}`}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-controls="gs-panel"
                tabIndex={i === active ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => {
                  const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                  if (!d) return;
                  const n = (i + d + groups.length) % groups.length;
                  setActive(n);
                  document.getElementById(`gs-tab-${groups[n].key}`)?.focus();
                }}
                style={{ "--g": x.tint, "--g-soft": x.soft }}
                className={cn(
                  "h-12 rounded-full px-6 text-[0.95rem] font-medium whitespace-nowrap transition-colors duration-300",
                  i === active ? "bg-[var(--g)] text-white" : "bg-[var(--g-soft)] text-[var(--g)] hover:bg-[color-mix(in_oklab,var(--g)_18%,white)]",
                )}
              >
                {x.name}
              </button>
            ))}
          </div>
        </div>
        <div
          id="gs-panel"
          role="tabpanel"
          aria-labelledby={`gs-tab-${g.key}`}
          style={{ "--g": g.tint, "--g-soft": g.soft }}
          className="relative isolate overflow-hidden rounded-[36px] bg-[var(--g-soft)] text-[#2b1822] transition-colors duration-700"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={g.key}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
              className="grid items-center gap-10 p-5 sm:p-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14 lg:p-14"
            >
              <div className="relative mx-auto grid w-full max-w-[480px] grid-cols-[1.5fr_1fr] gap-3">
                <div className="relative row-span-2 aspect-[3/4.6] overflow-hidden arch">
                  <Image src={g.images[0].src} alt={g.images[0].alt} fill sizes="(max-width: 1024px) 55vw, 300px" className="object-cover" />
                </div>
                {g.images.slice(1, 3).map((im) => (
                  <div key={im.src} className="relative min-h-32 overflow-hidden rounded-[24px]">
                    <Image src={im.src} alt={im.alt} fill sizes="(max-width: 1024px) 35vw, 190px" className="object-cover" />
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-3">
                  <h3 className="font-display text-[clamp(1.9rem,1.4rem+1.8vw,3rem)] leading-tight text-[var(--g)]">{g.name}</h3>
                  <p className="max-w-xl text-[1.02rem] leading-relaxed text-[#5c4651]">{g.text}</p>
                </div>
                <ul className="flex flex-col">
                  {g.services.map((s) => (
                    <li key={s.slug} className="border-b border-[color-mix(in_oklab,var(--g)_22%,transparent)]">
                      <Link href={`/service/${s.slug}`} className="group flex items-center gap-4 py-3.5 transition-[padding] duration-300 hover:pl-2">
                        <span className="min-w-0 flex-1">
                          <span className="block text-[1.05rem] font-medium group-hover:text-[var(--g)]">{s.name}</span>
                          {s.duration ? (
                            <span className="inline-flex items-center gap-1 text-[0.82rem] text-[#5c4651]">
                              <Clock aria-hidden="true" className="size-3.5" /> {s.duration}
                            </span>
                          ) : null}
                        </span>
                        <span className="text-right font-semibold text-[var(--g)] tabular-nums">
                          {s.price != null ? `From ${formatRupees(s.price)}` : "On request"}
                        </span>
                        <ArrowUpRight aria-hidden="true" className="size-4 text-[var(--g)]" />
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href={g.href} className="inline-flex h-12 items-center gap-2 self-start rounded-full bg-[var(--g)] px-6 font-medium text-white transition-transform motion-safe:hover:-translate-y-0.5">
                  See all in {g.name} <ArrowUpRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
