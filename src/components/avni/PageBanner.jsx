import { Breadcrumb } from "@/components/site/Breadcrumb";
import { groupStyle } from "@/lib/catalogue/groups";
import { cn } from "@/lib/utils";

import { AnyImage } from "./AnyImage";
import { Accent, scriptCase } from "./Title";

/** Arch photo with two smaller ones tucked behind its edges. */
export function PhotoCollage({ asset, photos, className, children, focus = "object-[50%_30%]" }) {
  const [main, second, third] = photos;
  return (
    <div className={cn("relative mx-auto w-full max-w-[460px] pb-8 pl-10", className)}>
      <div className="relative aspect-[4/5] overflow-hidden arch shadow-lg frame-gold">
        <AnyImage asset={asset} stock={main} sizes="(max-width: 1024px) 80vw, 420px" priority className={focus} />
      </div>
      {second ? (
        <div className="parallax-y absolute bottom-0 left-0 size-36 overflow-hidden rounded-full border-[6px] border-[var(--g-soft)] shadow-lg [--py:14px] sm:size-44">
          <AnyImage asset={second.url ? second : null} stock={second.url ? null : second} sizes="180px" />
        </div>
      ) : null}
      {third ? (
        <div className="parallax-y absolute top-4 -right-2 hidden h-36 w-28 overflow-hidden rounded-[999px] border-[6px] border-[var(--g-soft)] shadow-lg [--py:-16px] sm:block">
          <AnyImage asset={third.url ? third : null} stock={third.url ? null : third} sizes="120px" />
        </div>
      ) : null}
      {children}
    </div>
  );
}

/**
 * Page header for fixed routes: breadcrumb, script eyebrow, serif H1, intro, optional photo collage.
 * With `group` the header takes that service group's colour.
 */
export function PageBanner({ crumbs, eyebrow, title, intro, image, asset, photos, group, colors, children, aside, compact = false }) {
  const list = photos ?? (image ? [image] : []);
  const hasImage = Boolean(asset || list.length);
  return (
    <section
      style={colors ? { ...groupStyle(group), ...colors } : groupStyle(group)}
      className={cn("relative isolate overflow-hidden", group ? "bg-[var(--g-soft)] text-[#2b1822]" : "bg-petal")}
      aria-labelledby="page-title"
    >
      <div
        className={cn(
          "container-site grid items-center gap-10",
          compact ? "py-10 md:py-12" : "py-10 md:py-16",
          hasImage && "lg:grid-cols-[1.1fr_0.9fr] lg:gap-16",
        )}
      >
        <div className="flex flex-col items-start gap-5">
          <Breadcrumb items={crumbs} />
          {eyebrow ? <p className="font-script text-eyebrow-script [font-size:calc(var(--fs-eyebrow,1.9rem)*1.15)] text-[var(--g)]">{scriptCase(eyebrow)}</p> : null}
          <h1 id="page-title" className={cn("max-w-3xl text-display", group && "text-[#2b1822]")}>
            <Accent text={title} className="text-[var(--g)]" />
          </h1>
          {intro ? <p className={cn("measure text-lead", group && "text-[#5c4651]")}>{intro}</p> : null}
          {children}
        </div>
        {hasImage ? (
          <PhotoCollage asset={asset} photos={list} className={list.length > 1 ? "" : "hidden pl-0 lg:block"}>
            {aside}
          </PhotoCollage>
        ) : null}
      </div>
    </section>
  );
}
