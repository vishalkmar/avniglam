"use client";

import { ExternalLink, Monitor, RotateCw, Smartphone } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

import { MenuBuilder } from "../menus/MenuBuilder";
import { SettingsEditor } from "../settings/[key]/SettingsEditor";

const TABS = [
  { key: "topbar", label: "Top bar" },
  { key: "header", label: "Header and floating buttons" },
  { key: "menus", label: "Menus" },
  { key: "footer", label: "Footer" },
  { key: "social", label: "Social links" },
];

/** The website in a frame; reloads after every save on this page. */
function LivePreview() {
  const [stamp, setStamp] = useState(0);
  const [device, setDevice] = useState("desktop");
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const reload = () => setStamp((s) => s + 1);
    window.addEventListener("admin:site-saved", reload);
    return () => window.removeEventListener("admin:site-saved", reload);
  }, []);
  const phone = device === "phone";
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-h4 text-primary">Live preview</h2>
        <div className="flex items-center gap-1">
          <Button size="icon" variant={phone ? "ghost" : "secondary"} aria-label="Desktop preview" aria-pressed={!phone} onClick={() => setDevice("desktop")}>
            <Monitor aria-hidden="true" />
          </Button>
          <Button size="icon" variant={phone ? "secondary" : "ghost"} aria-label="Phone preview" aria-pressed={phone} onClick={() => setDevice("phone")}>
            <Smartphone aria-hidden="true" />
          </Button>
          <Button size="icon" variant="ghost" aria-label="Reload preview" onClick={() => setStamp((s) => s + 1)}>
            <RotateCw aria-hidden="true" />
          </Button>
          <Button size="icon" variant="ghost" href="/" external aria-label="Open the website">
            <ExternalLink aria-hidden="true" />
          </Button>
        </div>
      </div>
      <div className={cn("mx-auto w-full overflow-hidden rounded-card bg-card shadow-[0_0_0_1px_var(--hairline),var(--sh-md)]", phone && "max-w-[390px]")}>
        <div className={cn("relative overflow-hidden", phone ? "h-[680px]" : "h-[560px]")}>
          {/* Desktop: the 1440 px wide page scaled down to fit. */}
          <iframe
            key={stamp}
            title="Website preview"
            src={scrolled ? "/#main" : "/"}
            className={cn("origin-top-left border-0", phone ? "h-full w-full" : "h-[1120px] w-[200%] scale-50")}
          />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm text-muted">
        <input type="checkbox" checked={scrolled} onChange={(e) => setScrolled(e.target.checked)} className="accent-[var(--c-primary)]" />
        Show the page scrolled (to see the header after scrolling)
      </label>
      <p className="text-[0.8125rem] text-muted">The preview reloads after each save. Footer: scroll down inside the preview.</p>
    </div>
  );
}

export function ChromeEditor({ canEditSettings, canEditMenus }) {
  const [tab, setTab] = useState("topbar");
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,560px)]">
      <div className="flex min-w-0 flex-col gap-5">
        <div role="tablist" aria-label="Part of the page" className="flex flex-wrap gap-1 rounded-pill bg-surface p-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={cn("rounded-pill px-4 py-2 text-sm font-semibold transition-colors", tab === t.key ? "bg-card text-primary shadow-sm" : "text-muted hover:text-ink")}
            >
              {t.label}
            </button>
          ))}
        </div>
        {tab === "menus" ? <MenuBuilder canEdit={canEditMenus} /> : <SettingsEditor key={tab} settingKey={tab} canEdit={canEditSettings} />}
      </div>
      <aside className="xl:sticky xl:top-24 xl:self-start">
        <LivePreview />
      </aside>
    </div>
  );
}
