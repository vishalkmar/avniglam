"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { GROUPS } from "@/lib/catalogue/groups";
import { cn } from "@/lib/utils";

import { CategoryCard } from "./CategoryCard";

/** Picks from each group in turn, so a short view still shows the whole range. */
function firstOfEach(categories, max, groups) {
  const lanes = groups.map((g) => categories.filter((c) => c.group === g.key));
  const out = [];
  for (let row = 0; out.length < max && lanes.some((l) => l[row]); row++)
    for (const l of lanes) if (l[row] && out.length < max) out.push(l[row]);
  return out;
}

/** All categories with group tabs; cards re-flow smoothly when a tab changes. */
export function CategoryExplorer({ categories, showTabs = true, groups = GROUPS }) {
  const [group, setGroup] = useState("ALL");
  const reduce = useReducedMotion();
  const [all, setAll] = useState(false);
  const matching = group === "ALL" ? categories : categories.filter((c) => c.group === group);
  const list = group === "ALL" && !all ? firstOfEach(categories, 10, groups) : matching;
  const tabs = [{ key: "ALL", name: "All" }, ...groups.filter((g) => categories.some((c) => c.group === g.key))];

  return (
    <div className="flex flex-col gap-8">
      {showTabs ? (
        <div className="-mx-4 overflow-x-auto px-4 no-scrollbar" role="tablist" aria-label="Filter categories by group">
          <div className="flex w-max gap-2">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={group === t.key}
                onClick={() => setGroup(t.key)}
                className={cn(
                  "relative h-11 rounded-full px-5 text-[0.9rem] whitespace-nowrap transition-colors",
                  group === t.key ? "text-primary-ink" : "text-ink/75 ring-1 ring-line hover:bg-blush hover:text-primary",
                )}
              >
                {group === t.key ? (
                  <motion.span layoutId="cat-tab" className="absolute inset-0 rounded-full bg-primary" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                ) : null}
                <span className="relative">
                  {t.name}
                  <span className="ml-1.5 text-[0.75rem] tabular-nums">
                    {t.key === "ALL" ? categories.length : categories.filter((c) => c.group === t.key).length}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : null}
      <motion.ul layout={!reduce} className="card-grid grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((c) => (
            <motion.li
              key={c.slug}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
            >
              <CategoryCard category={c} className="h-full" />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      {list.length < matching.length ? (
        <Button variant="outline" size="lg" className="self-center" onClick={() => setAll(true)}>
          Show all {matching.length} categories
        </Button>
      ) : null}
    </div>
  );
}
