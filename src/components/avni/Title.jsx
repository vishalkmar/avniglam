import { cn } from "@/lib/utils";

import { LotusRule } from "./Ornaments";

/**
 * Renders editor text where words wrapped in *stars* become an elegant italic accent,
 * e.g. "Beauty at your *doorstep*". Plain text only — no HTML is ever interpreted.
 */
export function Accent({ text = "", className }) {
  const parts = String(text).split(/(\*[^*]+\*)/g).filter(Boolean);
  return parts.map((p, i) =>
    p.startsWith("*") && p.endsWith("*") ? (
      <em key={i} className={cn("font-accent", className)}>
        {p.slice(1, -1)}
      </em>
    ) : (
      <span key={i}>{p}</span>
    ),
  );
}

/** Script fonts are unreadable in capitals: "Why choose Avni Glam" -> "Why choose Avni". */
export const scriptCase = (text = "") => String(text).replace(/\b([A-Z])([A-Z]{2,})\b/g, (_, a, b) => a + b.toLowerCase());

/** Plain text of an accent title (for aria labels and metadata). */
export const plainTitle = (text = "") => String(text).replace(/\*/g, "");

/** Eyebrow + serif title + intro, left or centre aligned, revealed on scroll. */
/** `el` (optional): per-element styles from lib/style/element.js headEl(data). Hidden elements are left out. */
/** `edit`: field-name prefix for the visual editor's data-edit marks (e.g. "slides.0."); not visible. */
export function SectionHead({ eyebrow, title, intro, align = "left", as: H = "h2", onBand = false, className, children, el = {}, edit = "" }) {
  if (el.eyebrow?.hidden) eyebrow = "";
  if (el.title?.hidden) title = "";
  if (el.intro?.hidden) intro = "";
  if (!eyebrow && !title && !intro && !children) return null;
  return (
    <div
      data-reveal
      className={cn(
        "flex max-w-3xl flex-col gap-4",
        align === "center" && "mx-auto items-center text-center",
        className,
      )}
    >
      {eyebrow ? (
        <p
          className={cn(
            "font-script text-eyebrow-script",
            onBand ? "text-[#FFD9A0]" : "text-accent-text",
          )}
          style={el.eyebrow?.style}
          data-edit={`${edit}eyebrow`}
        >
          {scriptCase(eyebrow)}
        </p>
      ) : null}
      {title ? (
        <H className={cn("text-h2", onBand && "text-band-ink")} style={el.title?.style} data-edit={`${edit}title`}>
          <Accent text={title} className={onBand ? "text-[#FFD9A0]" : undefined} />
        </H>
      ) : null}
      {align === "center" && title ? <LotusRule /> : null}
      {intro ? (
        <p className={cn("measure text-lead", onBand && "text-band-ink/75")} style={el.intro?.style} data-edit={`${edit}intro`}>
          {intro}
        </p>
      ) : null}
      {children}
    </div>
  );
}
