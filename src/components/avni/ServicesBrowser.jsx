"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { useT } from "@/components/site/Texts";
import { Button } from "@/components/ui/Button";
import { GROUPS } from "@/lib/catalogue/groups";
import { cn } from "@/lib/utils";

import { ServiceCard } from "./ServiceCard";

const PAGE = 24;
const TYPES = [
  { key: "all", label: "services.tabAll" },
  { key: "popular", label: "services.tabPopular" },
  { key: "packages", label: "services.tabPackages" },
];

const norm = (s) =>
  String(s ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9 ]+/g, " ")
    .trim();

/**
 * The services hub: search by name, filter by category (sidebar on desktop, dropdown on mobile) and by
 * type, clear filters, load more. Filters live in the URL (?q=&category=&type=) so results can be shared
 * and the back button works. All data is already on the page; filtering is instant.
 *
 * @param {{ categories: object[], services: object[], lockedCategory?: string }} props
 *   lockedCategory: on a category page, only that category's services are searched and no sidebar is shown.
 */
export function ServicesBrowser(props) {
  return <ServicesBrowserView {...props} params={useSearchParams()} />;
}

const NO_PARAMS = new URLSearchParams();

/** The same view without the URL: the prerendered first paint, so nothing moves when the filters start. */
export function ServicesBrowserView({
  categories,
  services,
  lockedCategory = null,
  params = NO_PARAMS,
  showSearch = true,
  showTabs = true,
  groups = GROUPS,
}) {
  const tx = useT();
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState(params.get("q") ?? "");
  const category = lockedCategory ?? params.get("category") ?? "";
  const type = TYPES.some((t) => t.key === params.get("type")) ? params.get("type") : "all";
  const [shown, setShown] = useState(PAGE);
  const resultsRef = useRef(null);

  // Keep the search box in step with the URL (back/forward), adjusting state during render.
  const urlQ = params.get("q") ?? "";
  const [lastUrlQ, setLastUrlQ] = useState(urlQ);
  if (urlQ !== lastUrlQ) {
    setLastUrlQ(urlQ);
    if (urlQ !== q) setQ(urlQ);
  }

  const setParam = (patch) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    setShown(PAGE);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  // Debounced URL update while typing.
  useEffect(() => {
    const current = params.get("q") ?? "";
    if (q === current) return undefined;
    const id = setTimeout(() => setParam({ q }), 250);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const results = useMemo(() => {
    const terms = norm(params.get("q") ?? "")
      .split(" ")
      .filter(Boolean);
    return services.filter((s) => {
      if (category && !s.categorySlugs.includes(category)) return false;
      if (type === "popular" && !s.featured) return false;
      if (type === "packages" && !s.isPackage) return false;
      if (!terms.length) return true;
      const hay = norm(`${s.name} ${s.summary} ${s.category.name}`);
      return terms.every((t) => hay.includes(t));
    });
  }, [services, category, type, params]);

  const activeCategory = categories.find((c) => c.slug === category);
  const filtered = Boolean((params.get("q") ?? "") || (!lockedCategory && category) || type !== "all");
  const clear = () => {
    setQ("");
    setParam({ q: "", category: lockedCategory ? "" : "", type: "" });
  };
  const counts = useMemo(() => {
    const m = {};
    for (const s of services) for (const c of s.categorySlugs) m[c] = (m[c] ?? 0) + 1;
    return m;
  }, [services]);

  const sidebar = !lockedCategory ? (
    <aside className="hidden lg:block" aria-label="Categories">
      <div className="sticky top-[calc(var(--header-h)+24px)] flex max-h-[calc(100vh-var(--header-h)-48px)] flex-col gap-1 overflow-y-auto pr-3 pb-6">
        <button
          type="button"
          onClick={() => setParam({ category: "" })}
          className={cn(
            "flex items-center justify-between rounded-btn px-4 py-2.5 text-left text-[0.93rem] transition-colors",
            !category ? "bg-primary text-primary-ink" : "text-ink hover:bg-blush",
          )}
          aria-pressed={!category}
        >
          {tx("services.allCategories")}{" "}
          <span className="text-[0.78rem] tabular-nums">{services.length}</span>
        </button>
        {groups.map((g) => {
          const list = categories.filter((c) => c.group === g.key);
          if (!list.length) return null;
          return (
            <div key={g.key} className="mt-4 flex flex-col gap-0.5">
              <p className="px-4 pb-1.5 text-[0.66rem] font-medium tracking-[0.26em] text-accent-text uppercase">
                {g.name}
              </p>
              {list.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => setParam({ category: c.slug })}
                  aria-pressed={category === c.slug}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-btn px-4 py-2 text-left text-[0.9rem] transition-colors",
                    category === c.slug
                      ? "bg-blush font-medium text-primary"
                      : "text-ink/80 hover:bg-blush/60 hover:text-primary",
                  )}
                >
                  <span>{c.name}</span>
                  <span className="text-[0.75rem] text-muted tabular-nums">{counts[c.slug] ?? 0}</span>
                </button>
              ))}
            </div>
          );
        })}
      </div>
    </aside>
  ) : null;

  return (
    <div className={cn("grid gap-10", !lockedCategory && "lg:grid-cols-[270px_1fr]")}>
      {sidebar}
      <div className="flex min-w-0 flex-col gap-6">
        {/* Toolbar */}
        <div
          className={cn(
            "flex flex-col gap-3 rounded-card bg-card p-3 shadow-[0_0_0_1px_var(--hairline),var(--sh-sm)] md:flex-row md:items-center",
            !showSearch && !showTabs && (lockedCategory ? "hidden" : "lg:hidden"),
          )}
        >
          {showSearch ? (
            <label className="flex h-12 flex-1 items-center gap-3 rounded-btn bg-surface px-4">
              <Search aria-hidden="true" className="size-[18px] text-muted" strokeWidth={1.6} />
              <span className="sr-only">{tx("a11y.searchByName")}</span>
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={
                  lockedCategory
                    ? tx("services.searchIn", { name: activeCategory?.name ?? "" })
                    : tx("services.searchPlaceholder")
                }
                className="h-full w-full bg-transparent text-[0.98rem] outline-none placeholder:text-muted/80 [&::-webkit-search-cancel-button]:hidden"
              />
              {q ? (
                <button
                  type="button"
                  onClick={() => setQ("")}
                  aria-label={tx("a11y.clearSearch")}
                  className="text-muted hover:text-primary"
                >
                  <X aria-hidden="true" className="size-4" />
                </button>
              ) : null}
            </label>
          ) : null}
          {!lockedCategory ? (
            <label className="relative flex h-12 items-center gap-2 rounded-btn bg-surface px-4 lg:hidden">
              <SlidersHorizontal aria-hidden="true" className="size-4 text-muted" />
              <span className="sr-only">{tx("a11y.filterCategory")}</span>
              <select
                value={category}
                onChange={(e) => setParam({ category: e.target.value })}
                className="h-full w-full appearance-none bg-transparent text-[0.95rem] outline-none"
              >
                <option value="">
                  {tx("services.allCategories")} ({services.length})
                </option>
                {groups.map((g) => (
                  <optgroup key={g.key} label={g.name}>
                    {categories
                      .filter((c) => c.group === g.key)
                      .map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.name} ({counts[c.slug] ?? 0})
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </label>
          ) : null}
          {showTabs ? (
            <div className="flex gap-1 rounded-btn bg-surface p-1 md:ml-auto" role="group" aria-label="Type">
              {TYPES.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  aria-pressed={type === t.key}
                  onClick={() => setParam({ type: t.key === "all" ? "" : t.key })}
                  className={cn(
                    "h-10 flex-1 rounded-btn px-4 text-[0.86rem] whitespace-nowrap transition-colors",
                    type === t.key ? "bg-card text-primary shadow-sm" : "text-muted hover:text-primary",
                  )}
                >
                  {tx(t.label)}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Status line */}
        <div
          ref={resultsRef}
          className="flex flex-wrap items-center justify-between gap-3"
          aria-live="polite"
        >
          <p className="text-[0.93rem] text-muted">
            {tx("services.showing", { shown: Math.min(shown, results.length), total: results.length })}
            {activeCategory && !lockedCategory ? (
              <>
                {" "}
                <span className="font-medium text-primary">
                  {tx("services.in", { name: activeCategory.name })}
                </span>
              </>
            ) : null}
          </p>
          {filtered ? (
            <button
              type="button"
              onClick={clear}
              className="inline-flex items-center gap-1.5 text-[0.88rem] font-medium text-primary hover:text-accent-text"
            >
              <X aria-hidden="true" className="size-4" /> {tx("services.clear")}
            </button>
          ) : null}
        </div>

        {results.length ? (
          <ul
            className={cn(
              "grid gap-5 sm:grid-cols-2",
              lockedCategory ? "lg:grid-cols-3 xl:grid-cols-4" : "xl:grid-cols-3",
            )}
          >
            {results.slice(0, shown).map((s, i) => (
              <li key={s.id}>
                <ServiceCard
                  service={s}
                  priority={i < 3}
                  sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 30vw"
                />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-4 rounded-card bg-surface px-6 py-16 text-center">
            <p className="font-display text-[1.8rem] text-primary">{tx("services.noneTitle")}</p>
            <p className="max-w-md text-muted">{tx("services.noneText")}</p>
            <Button variant="outline" onClick={clear}>
              {tx("services.clear")}
            </Button>
          </div>
        )}

        {results.length > shown ? (
          <div className="flex justify-center pt-2">
            <Button variant="outline" size="lg" onClick={() => setShown((n) => n + PAGE)}>
              {tx("services.loadMore", { count: results.length - shown })}
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
