import { Mail, Phone } from "lucide-react";

import { AnyImage } from "@/components/avni/AnyImage";
import { LotusRule } from "@/components/avni/Ornaments";
import { resolvePhoto } from "@/components/avni/Photo";
import { Accent, SectionHead } from "@/components/avni/Title";
import { MapEmbed } from "@/components/enquiry/MapEmbed";
import { WhatsAppIcon } from "@/components/site/icons";
import { Button } from "@/components/ui/Button";
import Link from "@/components/ui/SmartLink";
import { el, headEl } from "@/lib/style/element";
import { getT } from "@/lib/texts/server";
import { cn } from "@/lib/utils";

import { LiteVideo } from "./LiteVideo";

/* Building blocks for any page (docs/cms phase 10). Each reads only its own section data and the
   business details passed in ctx; styles come from the section's Style tab (wrapper variables). */

const tone = (t) => (t === "surface" ? "bg-surface" : "bg-bg");
const hasCta = (c) => Boolean(c?.text && c?.href);
const COLS = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" };

export async function FeatureGrid({ data, tone: t }) {
  if (!data.items.length) return null;
  const items = await Promise.all(data.items.map(async (it) => ({ ...it, photo: it.imageId ? await resolvePhoto(it.imageId) : null })));
  return (
    <section className={cn("section-y", tone(t))}>
      <div className="container-site flex flex-col gap-10">
        <SectionHead el={headEl(data)} eyebrow={data.eyebrow} title={data.title} intro={data.intro} />
        <ul className={cn("card-grid grid gap-5", COLS[data.columns] ?? COLS[3])}>
          {items.map((it, i) => {
            const body = (
              <>
                {it.photo ? (
                  <span className="relative block aspect-[var(--card-ratio,4/3)] overflow-hidden rounded-[calc(var(--card-radius,26px)-8px)]">
                    <AnyImage asset={it.photo.asset} stock={it.photo.stock} sizes="(max-width: 640px) 100vw, 33vw" className="card-zoom transition-transform duration-700 motion-safe:group-hover:scale-105" />
                  </span>
                ) : null}
                <span className="flex flex-col gap-2 px-2 pt-4 pb-2">
                  <span className="font-display text-[1.35rem] leading-tight">{it.title}</span>
                  {it.text ? <span className="text-[0.95rem] leading-relaxed text-muted">{it.text}</span> : null}
                </span>
              </>
            );
            const cls = "card-lift group flex h-full flex-col rounded-[var(--card-radius,26px)] bg-[var(--card-bg,var(--c-card))] p-[var(--card-pad-d,10px)] text-[var(--card-ink,var(--c-ink))] shadow-[0_0_0_1px_var(--card-ring,var(--hairline)),var(--card-shadow-d,var(--sh-sm))] transition-transform duration-500 motion-safe:hover:-translate-y-1";
            return (
              <li key={i} data-reveal>
                {it.href ? (
                  <Link href={it.href} className={cls}>
                    {body}
                  </Link>
                ) : (
                  <div className={cls}>{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export async function VideoSection({ data, tone: t }) {
  if (!data.url) return null;
  const cover = data.imageId ? await resolvePhoto(data.imageId) : null;
  return (
    <section className={cn("section-y", tone(t))}>
      <div className="container-site flex max-w-5xl flex-col items-center gap-8">
        <SectionHead el={headEl(data)} eyebrow={data.eyebrow} title={data.title} intro={data.intro} align="center" />
        <LiteVideo url={data.url} cover={cover?.asset ? cover.src : null} title={data.title?.replace(/\*/g, "")} />
      </div>
    </section>
  );
}

export async function TeamSection({ data, tone: t }) {
  if (!data.items.length) return null;
  const items = await Promise.all(data.items.map(async (it) => ({ ...it, photo: it.imageId ? await resolvePhoto(it.imageId) : null })));
  return (
    <section className={cn("section-y", tone(t))}>
      <div className="container-site flex flex-col gap-10">
        <SectionHead el={headEl(data)} eyebrow={data.eyebrow} title={data.title} intro={data.intro} align="center" />
        <ul className="card-grid grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
          {items.map((p, i) => (
            <li key={i} data-reveal className="flex flex-col items-center gap-3 text-center">
              <span className="relative block aspect-[4/5] w-full overflow-hidden arch bg-surface">
                {p.photo ? <AnyImage asset={p.photo.asset} stock={p.photo.stock} sizes="(max-width: 768px) 45vw, 260px" /> : null}
              </span>
              <span className="font-display text-[1.3rem] leading-tight">{p.name}</span>
              {p.role ? <span className="text-[0.88rem] font-medium text-accent-text">{p.role}</span> : null}
              {p.text ? <span className="text-[0.9rem] text-muted">{p.text}</span> : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function PriceList({ data, tone: t }) {
  const groups = data.groups.filter((g) => g.items.length);
  if (!groups.length) return null;
  return (
    <section className={cn("section-y", tone(t))}>
      <div className="container-site flex max-w-5xl flex-col gap-10">
        <SectionHead el={headEl(data)} eyebrow={data.eyebrow} title={data.title} intro={data.intro} align="center" />
        <div className="grid gap-8 md:grid-cols-2">
          {groups.map((g, gi) => (
            <div key={gi} data-reveal className="flex flex-col gap-3 rounded-[var(--card-radius,26px)] bg-[var(--card-bg,var(--c-card))] p-6 shadow-[0_0_0_1px_var(--card-ring,var(--hairline)),var(--card-shadow-d,var(--sh-sm))]">
              <h3 className="font-display text-[1.5rem] text-primary">{g.title}</h3>
              <ul className="flex flex-col">
                {g.items.map((it, i) => (
                  <li key={i} className="flex items-baseline gap-3 border-b border-dashed border-line py-2.5 last:border-0">
                    <span className="flex flex-col">
                      <span className="font-medium">{it.name}</span>
                      {it.note ? <span className="text-[0.82rem] text-muted">{it.note}</span> : null}
                    </span>
                    <span aria-hidden="true" className="flex-1" />
                    <span className="font-semibold text-primary tabular-nums">{it.price}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {data.note ? <p className="text-center text-[0.9rem] text-muted">{data.note}</p> : null}
      </div>
    </section>
  );
}

export function BannerStrip({ data }) {
  const e = { text: el(data, "text"), cta: el(data, "cta.text") };
  return (
    <section className="bg-primary text-primary-ink">
      <div className="container-site flex flex-col items-center justify-center gap-4 py-5 text-center sm:flex-row sm:gap-6">
        {!e.text.hidden ? (
          <p className="text-[1.05rem] font-medium" style={e.text.style}>
            {data.text}
          </p>
        ) : null}
        {hasCta(data.cta) && !e.cta.hidden ? (
          <Button href={data.cta.href} variant="onBand" size="sm" style={e.cta.style}>
            {data.cta.text}
          </Button>
        ) : null}
      </div>
    </section>
  );
}

const SPACE = { small: "h-8 md:h-12", medium: "h-14 md:h-20", large: "h-24 md:h-32" };
export function Spacer({ data }) {
  return <div aria-hidden="true" className={SPACE[data.size] ?? SPACE.medium} />;
}

export function Divider({ data }) {
  return (
    <div aria-hidden="true" className="container-site flex justify-center py-6">
      {data.kind === "lotus" ? (
        <LotusRule />
      ) : data.kind === "dots" ? (
        <span className="flex gap-2 text-accent">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-1.5 rounded-full bg-current" />
          ))}
        </span>
      ) : (
        <span data-ornament className="rule-gold block h-px w-full max-w-3xl" />
      )}
    </div>
  );
}

export function QuoteSection({ data, tone: t }) {
  const e = { text: el(data, "text"), author: el(data, "author") };
  return (
    <section className={cn("section-y", tone(t))}>
      <figure className="container-site flex max-w-4xl flex-col items-center gap-6 text-center">
        {!e.text.hidden ? (
          <blockquote className="font-display text-[clamp(1.8rem,1.2rem+2.4vw,3.2rem)] leading-tight text-primary italic" style={e.text.style}>
            “<Accent text={data.text} />”
          </blockquote>
        ) : null}
        {data.author && !e.author.hidden ? (
          <figcaption className="font-script text-eyebrow-script text-accent-text" style={e.author.style}>
            {data.author}
          </figcaption>
        ) : null}
      </figure>
    </section>
  );
}

export function MapBlock({ data, ctx, tone: t }) {
  const a = ctx.business?.address ?? {};
  const address = [a.line1, a.line2, [a.city, a.pin].filter(Boolean).join(" "), a.state !== a.city ? a.state : ""].filter(Boolean).join(", ");
  if (!address && !ctx.business?.mapUrl) return null;
  const query = encodeURIComponent(address);
  return (
    <section className={cn("section-y", tone(t))}>
      <div className="container-site grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <SectionHead el={headEl(data)} eyebrow={data.eyebrow} title={data.title} intro={data.intro || address} />
        <MapEmbed
          embedUrl={ctx.business.mapUrl || `https://www.google.com/maps?q=${query}&output=embed`}
          openUrl={`https://www.google.com/maps/dir/?api=1&destination=${query}`}
          address={address}
        />
      </div>
    </section>
  );
}

export async function ContactStrip({ data, ctx, tone: t }) {
  const c = ctx.contact ?? {};
  const tx = await getT();
  const buttons = [
    data.showWhatsApp && c.whatsappHref ? { href: c.whatsappHref, label: tx("contact.whatsapp"), Icon: WhatsAppIcon, external: true } : null,
    data.showPhone && c.phone ? { href: c.phoneHref, label: c.phone, Icon: Phone } : null,
    data.showEmail && c.email ? { href: `mailto:${c.email}`, label: c.email, Icon: Mail } : null,
  ].filter(Boolean);
  if (!buttons.length) return null;
  return (
    <section className={cn("section-y", tone(t))}>
      <div className="container-site flex flex-col items-center gap-6 text-center">
        <SectionHead el={headEl(data)} eyebrow={data.eyebrow} title={data.title} intro={data.intro} align="center" />
        <div className="flex flex-wrap justify-center gap-3">
          {buttons.map(({ href, label, Icon, external }, i) => (
            <Button key={href} href={href} external={external} size="lg" variant={i === 0 ? "primary" : "outline"}>
              <Icon aria-hidden="true" className="size-5" /> {label}
            </Button>
          ))}
        </div>
      </div>
    </section>
  );
}
