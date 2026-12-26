import { Photo } from "@/components/avni/Photo";
import { Accent, scriptCase, SectionHead } from "@/components/avni/Title";
import { Breadcrumb } from "@/components/site/Breadcrumb";
import { Button } from "@/components/ui/Button";
import { iconFor } from "@/lib/sections/icons";
import { sanitizeRichText } from "@/lib/security/sanitize";
import { el, headEl } from "@/lib/style/element";
import { cn } from "@/lib/utils";

const tone = (t) => (t === "surface" ? "bg-surface" : "bg-bg");
const hasCta = (c) => Boolean(c?.text && c?.href);
const paragraphs = (text = "") =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

/* ------------------------------------------------------------------ page header */
export function PageHero({ data, ctx }) {
  const e = { ...headEl(data), cta: el(data, "cta.text") };
  return (
    <section className="relative overflow-hidden bg-petal">
      <div className="container-site grid items-center gap-12 py-14 md:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div className="flex flex-col gap-6">
          <Breadcrumb items={[{ label: ctx.page.title || "Page" }]} />
          {data.eyebrow && !e.eyebrow.hidden ? (
            <p className="font-script text-eyebrow-script [font-size:calc(var(--fs-eyebrow,1.9rem)*1.1)] text-accent-text" style={e.eyebrow.style}>
              {scriptCase(data.eyebrow)}
            </p>
          ) : null}
          <h1 className={cn("text-display", e.title.hidden && "sr-only")} style={e.title.style}>
            <Accent text={data.title} />
          </h1>
          {data.intro && !e.intro.hidden ? (
            <p className="max-w-xl text-lead" style={e.intro.style}>
              {data.intro}
            </p>
          ) : null}
          {hasCta(data.cta) && !e.cta.hidden ? (
            <div>
              <Button href={data.cta.href} size="lg" style={e.cta.style}>
                {data.cta.text}
              </Button>
            </div>
          ) : null}
        </div>
        <div className="relative mx-auto w-full max-w-[460px]">
          <div className="relative aspect-[4/5] overflow-hidden arch frame-gold shadow-lg">
            <Photo imageId={data.imageId} stock={data.stock} sizes="(max-width: 1024px) 90vw, 38vw" priority />
          </div>
          <div aria-hidden="true" className="absolute -bottom-5 -left-5 size-24 rounded-full bg-champagne motion-safe:animate-[float-soft_8s_ease-in-out_infinite]" />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ story */
export function StorySplit({ data, tone: t }) {
  return (
    <section className={cn("section-y", tone(t))}>
      <div className="container-site grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div data-reveal className={cn("relative", data.reverse ? "lg:order-1" : "lg:order-2")}>
          <div className="relative aspect-[5/6] overflow-hidden rounded-card shadow-lg">
            <Photo imageId={data.imageId} stock={data.stock} sizes="(max-width: 1024px) 100vw, 45vw" />
          </div>
        </div>
        <div className={cn("flex flex-col gap-6", data.reverse ? "lg:order-2" : "lg:order-1")}>
          <SectionHead el={headEl(data)} eyebrow={data.eyebrow} title={data.title} />
          <div data-reveal className="flex flex-col gap-4 text-[1.02rem] leading-relaxed text-ink/85" style={el(data, "text").style} hidden={el(data, "text").hidden}>
            {paragraphs(data.text).map((p, i) => (
              <p key={i} className={i === 0 && !/^[A-Z]{2,}/.test(p) ? "first-letter:float-left first-letter:mr-2 first-letter:font-display first-letter:text-[3.4rem] first-letter:leading-[0.9] first-letter:text-primary" : ""}>
                {p}
              </p>
            ))}
          </div>
          {hasCta(data.cta) && !el(data, "cta.text").hidden ? (
            <div>
              <Button href={data.cta.href} variant="outline" style={el(data, "cta.text").style}>
                {data.cta.text}
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ mission & vision */
export function MissionVision({ data, tone: t }) {
  const cards = [
    [data.missionTitle ?? "Our mission", data.mission, "mission"],
    [data.visionTitle ?? "Our vision", data.vision, "vision"],
  ];
  return (
    <section className={cn("section-y", tone(t))}>
      <div className="container-site flex flex-col gap-10">
        {data.eyebrow ? <SectionHead el={headEl(data)} eyebrow={data.eyebrow} align="center" /> : null}
        <div className="grid gap-6 md:grid-cols-2">
          {cards.map(([title, text, field], i) => (
            <article
              key={title}
              data-reveal
              className={cn(
                "relative flex flex-col gap-5 overflow-hidden rounded-card p-8 md:p-12",
                i === 0 ? "bg-primary text-primary-ink" : "bg-card shadow-[0_0_0_1px_var(--hairline),var(--sh-sm)]",
              )}
            >
              <span aria-hidden="true" className={cn("absolute -top-6 -right-2 font-display text-[9rem] leading-none italic", i === 0 ? "text-white/10" : "text-blush")}>
                {i === 0 ? "M" : "V"}
              </span>
              <h2 className={cn("relative font-display text-[2rem] leading-tight font-medium", i === 0 ? "text-primary-ink" : "text-primary")}>{title}</h2>
              <p className={cn("relative font-display text-[1.35rem] leading-snug italic", i === 0 ? "text-primary-ink/90" : "text-ink/85")} style={el(data, field).style}>
                {text}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ values */
export function ValuesGrid({ data, tone: t }) {
  return (
    <section className={cn("section-y", tone(t))}>
      <div className="container-site flex flex-col gap-12">
        <SectionHead el={headEl(data)} eyebrow={data.eyebrow} title={data.title} intro={data.intro} align="center" />
        <ul className={cn("grid gap-5 sm:grid-cols-2", data.items.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
          {data.items.map((it, i) => {
            const Icon = iconFor(it.icon);
            return (
              <li
                key={i}
                data-reveal
                className="group flex flex-col items-center gap-4 rounded-card bg-card px-6 py-9 text-center shadow-[0_0_0_1px_var(--hairline),var(--sh-sm)] transition duration-500 motion-safe:hover:-translate-y-1 hover:shadow-md"
              >
                <span className="inline-flex size-16 items-center justify-center rounded-full bg-blush text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-ink">
                  <Icon aria-hidden="true" className="size-6" strokeWidth={1.3} />
                </span>
                <h3 className="font-display text-[1.5rem] font-semibold text-primary" style={el(data, `items.${i}.title`).style}>
                  {it.title}
                </h3>
                <p className="text-[0.93rem] leading-relaxed text-muted" style={el(data, `items.${i}.text`).style}>
                  {it.text}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ philosophy */
export function Philosophy({ data }) {
  return (
    <section className="section-y bg-petal">
      <div className="container-site grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-20">
        <div className="flex flex-col gap-10">
          {data.eyebrow ? (
            <p className="font-script text-eyebrow-script [font-size:calc(var(--fs-eyebrow,1.9rem)*1.1)] text-accent-text" style={el(data, "eyebrow").style}>
              {scriptCase(data.eyebrow)}
            </p>
          ) : null}
          <p data-reveal className="font-display text-[clamp(1.9rem,1.4rem+2vw,3rem)] leading-[1.12] text-primary italic" style={el(data, "statement").style}>
            “{data.statement}”
          </p>
          <ol className="grid gap-6 sm:grid-cols-2">
            {data.points.map((p, i) => (
              <li key={i} data-reveal className="flex gap-4">
                <span className="font-display text-[2rem] leading-none text-accent italic">{String(i + 1).padStart(2, "0")}</span>
                <span className="flex flex-col gap-1">
                  <h3 className="text-[1.02rem] font-medium text-ink" style={el(data, `points.${i}.title`).style}>
                    {p.title}
                  </h3>
                  <p className="text-[0.92rem] leading-relaxed text-muted" style={el(data, `points.${i}.text`).style}>
                    {p.text}
                  </p>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div data-reveal className="relative mx-auto aspect-[3/4] w-full max-w-[400px] overflow-hidden arch shadow-lg">
          <Photo imageId={data.imageId} stock={data.stock} sizes="(max-width: 1024px) 80vw, 32vw" />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ rich text */
export function RichText({ data, tone: t, ctx }) {
  const html = sanitizeRichText(data.html);
  const isFirst = !ctx.prev;
  // A photo from the library (never raw <img> in the text): beside the text on desktop, above it on phones.
  const side = data.imageId && data.imagePlace !== "top" ? data.imagePlace : null;
  const photo = data.imageId ? (
    <div className={cn("relative overflow-hidden rounded-[var(--card-radius,26px)]", side ? "aspect-[4/5]" : "aspect-[16/9]")}>
      <Photo imageId={data.imageId} sizes={side ? "(max-width: 1024px) 90vw, 40vw" : "(max-width: 1024px) 90vw, 760px"} />
    </div>
  ) : null;
  return (
    <section className={cn(isFirst ? "pt-12 pb-20 md:pt-16" : "section-y", tone(t))}>
      <div className={cn("container-site flex flex-col gap-6", side ? "max-w-6xl" : "max-w-3xl")}>
        {isFirst ? <Breadcrumb items={[{ label: ctx.page.title || "Page" }]} /> : null}
        {data.eyebrow || data.title ? <SectionHead el={headEl(data)} eyebrow={data.eyebrow} title={data.title} as={isFirst ? "h1" : "h2"} /> : null}
        {side ? (
          <div className="grid items-start gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-12">
            <div className={cn("prose-site", side === "left" && "lg:order-2")} dangerouslySetInnerHTML={{ __html: html }} />
            {photo}
          </div>
        ) : (
          <>
            {photo}
            {/* Safe: sanitised with the allow-list in lib/security/sanitize. */}
            <div className="prose-site" dangerouslySetInnerHTML={{ __html: html }} />
          </>
        )}
      </div>
    </section>
  );
}
