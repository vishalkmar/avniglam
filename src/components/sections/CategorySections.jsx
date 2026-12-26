import { ArrowRight } from "lucide-react";
import { Suspense } from "react";

import { BookButton } from "@/components/avni/BookButton";
import { CategoryCard } from "@/components/avni/CategoryCard";
import { PageBanner } from "@/components/avni/PageBanner";
import { ServicesBrowser, ServicesBrowserView } from "@/components/avni/ServicesBrowser";
import { SectionHead } from "@/components/avni/Title";
import { WhatsAppIcon } from "@/components/site/icons";
import { Button } from "@/components/ui/Button";
import Link from "@/components/ui/SmartLink";
import { Accordion } from "@/components/ui/Tabs";
import { getGroups } from "@/lib/catalogue/groups-server";
import { formatRupees } from "@/lib/format";
import { sanitizeRichText } from "@/lib/security/sanitize";
import { getMedia } from "@/lib/site-data";
import { getSitePhotos } from "@/lib/site-photos";
import { imageForCategory, imageForService } from "@/lib/stockImages";
import { getT } from "@/lib/texts/server";
import { whatsappHref } from "@/lib/whatsapp";

/*
 * Blocks of the category template (Admin > Pages > Category pages). Each gets the category in ctx.category;
 * its own page settings (category.content) can change the banner and hide blocks (see the route).
 */

const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

/** The category's own colours over its group's, as CSS variables (or nothing when not set). */
export function categoryColors(content) {
  const out = {};
  if (content?.tint) out["--g"] = content.tint;
  if (content?.soft) out["--g-soft"] = content.soft;
  return Object.keys(out).length ? out : undefined;
}

export async function CategoryBanner({ data, ctx }) {
  const c = ctx.category;
  const content = c.content;
  const [t, { groups }, allGroups, extraPhotos] = await Promise.all([getT(), getSitePhotos(), getGroups(), Promise.all([content?.photo2, content?.photo3].filter(Boolean).map((id) => getMedia(id)))]);
  const group = allGroups.find((g) => g.key === c.group);
  const prices = c.services.filter((s) => s.showPrice && s.priceFrom != null).map((s) => s.priceFrom);
  const from = data.showFrom && content?.showFrom !== false && prices.length ? Math.min(...prices) : null;
  // The banner uses photos that are not on the service or category cards below it.
  const shown = (item, stock) => item.image?.url ?? stock(item).src;
  const onCards = new Set([...c.services.map((s) => shown(s, imageForService)), ...c.related.map((r) => shown(r, imageForCategory))]);
  const cover = c.image ? { src: c.image.url, alt: c.image.alt } : imageForCategory(c);
  const chosen = extraPhotos.filter(Boolean);
  const photos = [cover, ...chosen, ...groups[c.group].filter((p) => p.src !== cover.src && !onCards.has(p.src))].slice(0, 3);
  const name = c.name.toLowerCase();
  const brand = ctx.business.name;
  const waText = content?.whatsappText ? fill(content.whatsappText, { brand, name: c.name }) : t("category.whatsappMessage", { brand, name });
  return (
    <PageBanner
      crumbs={[{ label: "All services", href: "/services" }, { label: c.name }]}
      eyebrow={content?.eyebrow || group?.name}
      title={content?.title || c.name}
      intro={c.intro || c.tagline}
      asset={c.image}
      group={c.group}
      colors={categoryColors(content)}
      photos={photos}
      aside={
        from != null ? (
          <div className="absolute right-2 bottom-2 z-10 rounded-[22px] bg-card px-5 py-4 text-ink shadow-lg">
            <p className="text-[0.82rem] text-muted">{t("category.startingFrom")}</p>
            <p className="text-[1.8rem] leading-tight font-semibold text-[var(--g)] tabular-nums">{formatRupees(from)}</p>
          </div>
        ) : null
      }
    >
      {data.showBook || (data.showWhatsApp && ctx.contact.whatsapp) ? (
        <div className="mt-1 flex flex-wrap items-center gap-3">
          {data.showBook ? (
            <BookButton size="lg" variant="group">
              {t("btn.bookService")}
            </BookButton>
          ) : null}
          {data.showWhatsApp && ctx.contact.whatsapp ? (
            <Button href={whatsappHref(ctx.contact.whatsapp, waText)} external variant="outline" size="lg">
              <WhatsAppIcon className="size-5" /> {t("btn.askWhatsapp")}
            </Button>
          ) : null}
        </div>
      ) : null}
      {data.showCount ? (
        <p className="text-[0.88rem] text-muted">{c.services.length === 1 ? t("category.countOne") : t("category.count", { count: c.services.length })}</p>
      ) : null}
    </PageBanner>
  );
}

export async function CategoryServices({ data, ctx }) {
  const c = ctx.category;
  const t = await getT();
  const opts = { categories: [{ slug: c.slug, name: c.name, group: c.group }], services: c.services, lockedCategory: c.slug, showSearch: data.showSearch, showTabs: data.showTabs };
  return (
    <section className="section-y bg-bg" aria-label={`${c.name} services`}>
      <div className="container-site">
        {c.services.length ? (
          <Suspense fallback={<ServicesBrowserView {...opts} />}>
            <ServicesBrowser {...opts} />
          </Suspense>
        ) : (
          <div className="rounded-card bg-surface px-6 py-16 text-center">
            <p className="font-display text-[1.8rem] text-primary">{t("category.emptyTitle")}</p>
            <p className="mt-2 text-muted">{t("category.emptyText")}</p>
          </div>
        )}
      </div>
    </section>
  );
}

export function CategoryGuide({ ctx }) {
  const guide = ctx.category.guide ? sanitizeRichText(ctx.category.guide) : "";
  if (!guide) return null;
  return (
    <section className="section-y bg-surface">
      {/* Safe: sanitised with the allow-list in lib/security/sanitize. */}
      <div className="container-site max-w-3xl prose-site" dangerouslySetInnerHTML={{ __html: guide }} />
    </section>
  );
}

export async function CategoryFaq({ ctx }) {
  const c = ctx.category;
  if (!c.faqs.length) return null;
  const t = await getT();
  return (
    <section className="section-y bg-bg">
      <div className="container-site grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <SectionHead eyebrow={t("category.faqEyebrow")} title={t("category.faqTitle", { name: c.name })} />
        <Accordion items={c.faqs.map((f, i) => ({ id: String(i), title: f.q, content: <p className="text-muted">{f.a}</p> }))} />
      </div>
    </section>
  );
}

export async function CategoryRelated({ data, ctx }) {
  const related = ctx.category.related.slice(0, data.limit);
  if (!related.length) return null;
  const t = await getT();
  return (
    <section className="section-y bg-surface">
      <div className="container-site flex flex-col gap-10">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <SectionHead eyebrow={t("category.relatedEyebrow")} title={t("category.relatedTitle")} />
          <Link href="/categories" className="inline-flex items-center gap-2 font-medium text-primary hover:text-accent-text">
            {t("btn.allCategories")} <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {related.map((r) => (
            <li key={r.slug}>
              <CategoryCard category={r} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
