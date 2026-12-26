import { ArrowUpRight } from "lucide-react";

import Link from "@/components/ui/SmartLink";
import { groupStyle } from "@/lib/catalogue/groups";
import { imageForCategory } from "@/lib/stockImages";
import { cn } from "@/lib/utils";

import { AnyImage } from "./AnyImage";

/** Category card: arch photo on the group's own colour, name, short text, count and Explore arrow. */
export function CategoryCard({ category, className }) {
  const count = category.count ?? category._count?.services ?? 0;
  return (
    <Link
      href={`/services/${category.slug}`}
      style={groupStyle(category.group)}
      className={cn(
        "card-lift group relative flex flex-col overflow-hidden rounded-[var(--card-radius,26px)] bg-[var(--card-bg,var(--g-soft))] p-3 text-[var(--card-ink,#2b1822)] transition-[box-shadow,transform] duration-500 motion-safe:hover:-translate-y-1.5 hover:shadow-[0_24px_44px_-24px_var(--g)]",
        className,
      )}
    >
      <span className="shine-hover relative block aspect-[var(--card-ratio,4/4.4)] overflow-hidden arch">
        <AnyImage
          asset={category.image}
          stock={imageForCategory(category)}
          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 240px"
          className="card-zoom transition-transform duration-[1.2s] ease-out motion-safe:group-hover:scale-110"
        />
      </span>
      <span className="flex flex-1 flex-col gap-1 px-1.5 pt-4 pb-2">
        <span className="font-display text-[1.12rem] leading-tight sm:text-[1.25rem]">{category.name}</span>
        {category.tagline ? (
          <span data-card-part="summary" className="line-clamp-2 text-[0.84rem] leading-snug opacity-80">
            {category.tagline}
          </span>
        ) : null}
        <span className="mt-auto flex items-center justify-between pt-3 text-[0.84rem] font-semibold text-[var(--g)]">
          {count} {count === 1 ? "service" : "services"}
          <span className="inline-flex size-9 items-center justify-center rounded-full bg-[var(--g)] text-white transition-transform duration-300 group-hover:rotate-45">
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </span>
        </span>
      </span>
    </Link>
  );
}
