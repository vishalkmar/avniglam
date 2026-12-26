import { ArrowUpRight, Clock, Mail, MapPin, Phone } from "lucide-react";

import { FooterNewsletter } from "@/components/content/FooterNewsletter";
import Link from "@/components/ui/SmartLink";
import { currentYear } from "@/lib/site-chrome";
import { getT } from "@/lib/texts/server";

import { CookieSettingsButton } from "./CookieConsent";
import { SOCIAL } from "./icons";
import { Logo } from "./Logo";

function FooterLinks({ title, items }) {
  if (!items.length) return null;
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-[0.7rem] font-medium tracking-[0.28em] text-band-ink/55 uppercase">{title}</h2>
      <ul className="flex flex-col gap-2.5">
        {items.map((i) => {
          const ext = i.newTab || /^https?:\/\//.test(i.href);
          const cls = "text-[0.95rem] text-band-ink/85 transition-colors hover:text-band-ink";
          return (
            <li key={i.id ?? i.href}>
              {ext ? (
                <a href={i.href} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1 ${cls}`}>
                  {i.label} <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </a>
              ) : (
                <Link href={i.href} className={cls}>
                  {i.label}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * Footer: brand + about + social, quick links, popular services, categories, contact, newsletter and the
 * bottom bar with the automatic year and legal links. Content from Settings > Footer / Business and Menus.
 */
export async function Footer({ chrome }) {
  const { footer, business, contact, social, menus } = chrome;
  const [year, t] = await Promise.all([currentYear(), getT()]);
  const a = business.address;
  // Without a public address, the areas the team visits are shown instead.
  const addressLine = a.line1 ? [a.line1, a.line2, a.city, a.pin].filter(Boolean).join(", ") : "";
  const socials = footer.showSocial === false ? [] : SOCIAL.filter((s) => social[s.key]);
  const hex = (v) => (/^#[0-9a-fA-F]{6}$/.test(v ?? "") ? v : undefined);
  const own = Object.fromEntries(Object.entries({ backgroundColor: hex(footer.bg), color: hex(footer.ink), "--c-accent": hex(footer.accent), "--c-band-ink": hex(footer.ink) }).filter(([, v]) => v));
  const iconLink =
    "inline-flex size-10 items-center justify-center rounded-full border border-[color-mix(in_oklab,var(--c-band-ink)_22%,transparent)] text-band-ink/85 transition-colors hover:border-accent hover:text-band-ink";
  const groupLinks = (menus.groups ?? []).map((g) => ({ label: g.label, href: g.href }));

  return (
    <footer className="relative overflow-hidden bg-band text-band-ink" style={own} data-testid="site-footer">
      {/* Soft rose-gold glow and a thin top rule */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_90%_0%,color-mix(in_oklab,var(--c-accent)_18%,transparent),transparent_70%)]"
      />
      <div className="relative container-site">
        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.4fr] lg:gap-10">
          <div className="flex flex-col gap-5">
            <Logo chrome={chrome} onDark />
            <p className="max-w-sm text-[0.95rem] leading-relaxed text-band-ink/75">{footer.aboutText}</p>
            {socials.length ? (
              <ul className="flex flex-wrap gap-2" aria-label={t("a11y.socialMedia")}>
                {socials.map(({ key, label, Icon }) => (
                  <li key={key}>
                    <a href={social[key]} target="_blank" rel="noopener noreferrer" className={iconLink} aria-label={label}>
                      <Icon className="size-[18px]" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          {footer.showQuick !== false ? <FooterLinks title={t("footer.quick")} items={menus.quick} /> : null}
          {footer.showPopular !== false ? <FooterLinks title={t("footer.popular")} items={menus.services} /> : null}
          {footer.showCategories !== false ? <FooterLinks title={t("footer.categories")} items={groupLinks} /> : null}

          {footer.showContact !== false ? (
          <div className="flex flex-col gap-4">
            <h2 className="text-[0.7rem] font-medium tracking-[0.28em] text-band-ink/55 uppercase">{t("footer.contact")}</h2>
            <ul className="flex flex-col gap-3 text-[0.95rem] text-band-ink/85">
              {contact.phone ? (
                <li>
                  <a href={contact.phoneHref} className="inline-flex items-center gap-2.5 hover:text-band-ink">
                    <Phone aria-hidden="true" className="size-4 text-accent" strokeWidth={1.5} /> {contact.phone}
                  </a>
                </li>
              ) : null}
              {contact.email ? (
                <li>
                  <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-2.5 break-all hover:text-band-ink">
                    <Mail aria-hidden="true" className="size-4 shrink-0 text-accent" strokeWidth={1.5} /> {contact.email}
                  </a>
                </li>
              ) : null}
              {business.hours ? (
                <li className="inline-flex items-start gap-2.5">
                  <Clock aria-hidden="true" className="mt-1 size-4 shrink-0 text-accent" strokeWidth={1.5} /> {business.hours}
                </li>
              ) : null}
              {addressLine || business.serviceAreas ? (
                <li className="inline-flex items-start gap-2.5">
                  <MapPin aria-hidden="true" className="mt-1 size-4 shrink-0 text-accent" strokeWidth={1.5} />
                  <span>{addressLine || business.serviceAreas}</span>
                </li>
              ) : null}
            </ul>
            {footer.showNewsletter ? (
              <div className="mt-3">
                <FooterNewsletter />
              </div>
            ) : null}
          </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-4 border-t border-[color-mix(in_oklab,var(--c-band-ink)_12%,transparent)] py-6 text-[0.82rem] text-band-ink/60 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {footer.bottomText}
          </p>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {menus.legal.map((i) => (
              <li key={i.id}>
                <Link href={i.href} className="hover:text-band-ink">
                  {i.label}
                </Link>
              </li>
            ))}
            <li>
              <CookieSettingsButton />
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
