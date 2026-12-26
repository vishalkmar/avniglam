"use client";

import { ArrowRight, ChevronDown, Menu, Phone, Search } from "lucide-react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Dialog";
import Link from "@/components/ui/SmartLink";
import { iconFor } from "@/lib/sections/icons";
import { cn } from "@/lib/utils";

import { WhatsAppIcon } from "./icons";
import { useT } from "./Texts";

const SearchDialog = dynamic(() => import("./SearchDialog").then((m) => m.SearchDialog), { ssr: false });

const MEGA_HREF = "/categories";

const isActive = (pathname, href) => {
  if (href === "/") return pathname === "/";
  const base = href.split(/[?#]/)[0];
  if (base === "/services") return pathname === "/services" || pathname.startsWith("/services/") || pathname.startsWith("/service/");
  return pathname === base || pathname.startsWith(`${base}/`);
};

/** The Beauty Categories panel: six groups, each with its categories and service counts. */
function MegaPanel({ groups, id, onNavigate }) {
  const t = useT();
  return (
    <div
      id={id}
      data-testid="mega-menu"
      className="absolute inset-x-0 top-full z-50 border-t border-hairline bg-card/97 shadow-lg backdrop-blur-xl"
    >
      <div className="container-site grid grid-cols-3 gap-x-8 gap-y-7 py-9 xl:grid-cols-6">
        {groups.map((g) => {
          const Icon = iconFor(g.icon);
          return (
            <div key={g.href} className="flex flex-col gap-3">
              <Link
                href={g.href}
                onClick={onNavigate}
                className="group/g flex items-center gap-2.5 font-display text-[1.3rem] leading-tight font-semibold text-primary"
              >
                <span className="inline-flex size-8 items-center justify-center rounded-full bg-blush text-accent-text">
                  <Icon aria-hidden="true" className="size-4" strokeWidth={1.5} />
                </span>
                {g.label}
              </Link>
              <ul className="flex flex-col gap-1.5 border-l border-line pl-4">
                {g.categories.map((c) => (
                  <li key={c.href}>
                    <Link
                      href={c.href}
                      onClick={onNavigate}
                      className="group/c flex items-baseline justify-between gap-2 text-[0.9rem] text-ink/80 transition-colors hover:text-primary"
                    >
                      <span>{c.label}</span>
                      <span className="text-[0.72rem] text-muted tabular-nums">{c.count}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <div className="border-t border-hairline bg-blush/60">
        <div className="container-site flex flex-wrap items-center justify-between gap-3 py-3.5 text-sm">
          <p className="text-muted">{t("header.megaNote")}</p>
          <Link href="/services" onClick={onNavigate} className="inline-flex items-center gap-1.5 font-medium text-primary">
            {t("btn.browseAll")} <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

/**
 * Interactive public header: sticky glass bar, Beauty Categories mega menu, search, WhatsApp, booking CTA
 * and a mobile drawer. Every label and link comes from Admin > Menus and Settings.
 */
export function HeaderNav({ items, groups, header, contact, logo }) {
  const t = useT();
  const pathname = usePathname();
  // Admin > Header & footer: colours (checked hex values only; empty = theme).
  const hex = (v) => (/^#[0-9a-fA-F]{6}$/.test(v ?? "") ? v : undefined);
  const headerVars = Object.fromEntries(
    Object.entries({ "--hdr-bg": hex(header.bg), "--hdr-bg-s": hex(header.scrolledBg), "--hdr-ink": hex(header.ink) }).filter(([, v]) => v),
  );
  const ctaStyle = hex(header.ctaBg) || hex(header.ctaInk) ? { backgroundColor: hex(header.ctaBg), color: hex(header.ctaInk) } : undefined;
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [search, setSearch] = useState(false);
  const [openGroup, setOpenGroup] = useState(null);
  const megaId = useId();
  const closeTimer = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on navigation (adjusting state during render, as React recommends).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMega(false);
    setDrawer(false);
  }

  useEffect(() => {
    if (!mega) return undefined;
    const onKey = (e) => e.key === "Escape" && setMega(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mega]);

  // Ctrl/Cmd + K opens search.
  useEffect(() => {
    if (!header.showSearch) return undefined;
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [header.showSearch]);

  const openMega = () => {
    clearTimeout(closeTimer.current);
    setMega(true);
  };
  const closeMegaSoon = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMega(false), 140);
  };

  const linkCls = (active) =>
    cn(
      "relative inline-flex h-10 items-center gap-1 px-3 text-[0.93rem] font-normal tracking-[0.01em] transition-colors",
      "after:absolute after:inset-x-3 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-300",
      "hover:text-primary hover:after:scale-x-100",
      active ? "text-primary after:scale-x-100" : "[color:var(--hdr-ink,color-mix(in_oklab,var(--c-ink)_80%,transparent))]",
    );

  return (
    <header
      className={cn(
        "z-50 w-full transition-[background-color,box-shadow,backdrop-filter] duration-300",
        header.sticky ? "sticky top-0" : "relative",
        scrolled || mega
          ? "bg-[color-mix(in_oklab,var(--hdr-bg-s,var(--hdr-bg,var(--c-bg)))_86%,transparent)] shadow-[0_1px_0_var(--hairline),0_10px_30px_-18px_rgb(60_20_30/0.25)] backdrop-blur-xl"
          : "bg-[var(--hdr-bg,var(--c-bg))]",
      )}
      onMouseLeave={closeMegaSoon}
      data-testid="site-header"
      style={headerVars}
      data-scrolled={scrolled ? "true" : undefined}
    >
      <div className="container-site flex h-[var(--header-h)] items-center justify-between gap-4">
        {logo}

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center">
            {items.map((item) =>
              item.href === MEGA_HREF && groups.length ? (
                <li key={item.id} onMouseEnter={openMega}>
                  <button
                    type="button"
                    className={linkCls(mega || isActive(pathname, item.href))}
                    aria-expanded={mega}
                    aria-controls={megaId}
                    onClick={() => setMega((v) => !v)}
                  >
                    {item.label}
                    <ChevronDown
                      aria-hidden="true"
                      className={cn("size-3.5 transition-transform duration-300", mega && "rotate-180")}
                      strokeWidth={1.75}
                    />
                  </button>
                </li>
              ) : (
                <li key={item.id} onMouseEnter={closeMegaSoon}>
                  <Link
                    href={item.href}
                    target={item.newTab ? "_blank" : undefined}
                    aria-current={isActive(pathname, item.href) ? "page" : undefined}
                    className={linkCls(isActive(pathname, item.href))}
                  >
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="flex items-center gap-1.5">
          {header.showSearch ? (
            <button
              type="button"
              onClick={() => setSearch(true)}
              className="inline-flex size-10 items-center justify-center rounded-full [color:var(--hdr-ink,color-mix(in_oklab,var(--c-ink)_75%,transparent))] transition-colors hover:bg-blush hover:text-primary"
              aria-label={t("a11y.searchServices")}
            >
              <Search aria-hidden="true" className="size-[18px]" strokeWidth={1.6} />
            </button>
          ) : null}
          {contact.whatsappHref && header.showWhatsApp !== false ? (
            <a
              href={contact.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden size-10 items-center justify-center rounded-full [color:var(--hdr-ink,color-mix(in_oklab,var(--c-ink)_75%,transparent))] transition-colors hover:bg-blush hover:text-primary sm:inline-flex"
              aria-label={t("btn.enquireWhatsapp")}
            >
              <WhatsAppIcon className="size-[19px]" />
            </a>
          ) : null}
          {header.showCall && contact.phone ? (
            <a
              href={contact.phoneHref}
              className="hidden size-10 items-center justify-center rounded-full [color:var(--hdr-ink,color-mix(in_oklab,var(--c-ink)_75%,transparent))] transition-colors hover:bg-blush hover:text-primary xl:inline-flex"
              aria-label={`Call ${contact.phone}`}
            >
              <Phone aria-hidden="true" className="size-[18px]" strokeWidth={1.6} />
            </a>
          ) : null}
          <Button href={header.ctaHref} size="sm" className="ml-1 hidden sm:inline-flex" style={ctaStyle}>
            {header.ctaText}
          </Button>
          <button
            type="button"
            onClick={() => setDrawer(true)}
            className="inline-flex size-10 items-center justify-center rounded-full text-primary hover:bg-blush lg:hidden"
            aria-label={t("a11y.openMenu")}
          >
            <Menu aria-hidden="true" className="size-6" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {mega ? (
        <div onMouseEnter={openMega} className="hidden lg:block">
          <MegaPanel groups={groups} id={megaId} onNavigate={() => setMega(false)} />
        </div>
      ) : null}

      <Drawer open={drawer} onClose={() => setDrawer(false)} title="Menu" side="right">
        <nav aria-label="Mobile" className="flex flex-col">
          <ul className="flex flex-col">
            {items.map((item) =>
              item.href === MEGA_HREF && groups.length ? (
                <li key={item.id} className="border-b border-line">
                  <Link href={item.href} className="flex py-3.5 font-display text-[1.4rem] text-primary">
                    {item.label}
                  </Link>
                  <ul className="flex flex-col pb-3">
                    {groups.map((g) => {
                      const open = openGroup === g.href;
                      return (
                        <li key={g.href}>
                          <button
                            type="button"
                            className="flex w-full items-center justify-between py-2 pl-2 text-left text-[0.95rem] text-ink"
                            aria-expanded={open}
                            onClick={() => setOpenGroup(open ? null : g.href)}
                          >
                            {g.label}
                            <ChevronDown aria-hidden="true" className={cn("size-4 transition-transform", open && "rotate-180")} />
                          </button>
                          {open ? (
                            <ul className="mb-2 ml-2 flex flex-col gap-0.5 border-l border-line pl-4">
                              {g.categories.map((c) => (
                                <li key={c.href}>
                                  <Link href={c.href} className="flex justify-between py-1.5 text-[0.9rem] text-muted">
                                    {c.label}
                                    <span className="tabular-nums">{c.count}</span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ) : (
                <li key={item.id} className="border-b border-line">
                  <Link
                    href={item.href}
                    aria-current={isActive(pathname, item.href) ? "page" : undefined}
                    className="flex py-3.5 font-display text-[1.4rem] text-primary"
                  >
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
          <div className="mt-6 flex flex-col gap-3">
            <Button href={header.ctaHref} size="lg">
              {header.ctaText}
            </Button>
            {contact.whatsappHref ? (
              <Button href={contact.whatsappHref} external variant="secondary" size="lg">
                <WhatsAppIcon className="size-5" /> {t("btn.enquireWhatsapp")}
              </Button>
            ) : null}
            {contact.phone ? (
              <a href={contact.phoneHref} className="mt-1 text-center text-sm text-muted">
                {t("header.orCall")} <span className="font-medium text-primary">{contact.phone}</span>
              </a>
            ) : null}
          </div>
        </nav>
      </Drawer>

      {search ? <SearchDialog open={search} onClose={() => setSearch(false)} /> : null}
    </header>
  );
}
