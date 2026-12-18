import { CategoryCard } from "@/components/avni/CategoryCard";
import { PageBanner } from "@/components/avni/PageBanner";
import { CtaBand } from "@/components/sections/HomeSections";
import Link from "@/components/ui/SmartLink";
import { getCatalogue } from "@/lib/catalogue/data";
import { GROUPS, groupStyle } from "@/lib/catalogue/groups";
import { iconFor } from "@/lib/sections/icons";
import { SECTIONS } from "@/lib/sections/registry";
import { getSiteChrome } from "@/lib/site-chrome";
import { STOCK } from "@/lib/stockImages";

export const metadata = {
  title: "Beauty Categories",
  description:
    "Thirty beauty service categories in six groups: face and skin, makeup and draping, hair, waxing and body, hands, feet and nails, and bridal packages, all at home.",
  alternates: { canonical: "/categories" },
};

/** /categories — every category, grouped, with a jump bar. */
export default async function CategoriesPage() {
  const [{ categories, services }, chrome] = await Promise.all([getCatalogue(), getSiteChrome()]);
  const groups = GROUPS.map((g) => ({ ...g, categories: categories.filter((c) => c.group === g.key) })).filter(
    (g) => g.categories.length,
  );
  return (
    <>
      <PageBanner
        crumbs={[{ label: "Beauty categories" }]}
        eyebrow={`${categories.length} categories · ${services.length} services`}
        title="Beauty *categories*"
        intro="Every kind of care we bring to your home, grouped so you can find it quickly. Open a category to see its services, prices and what each visit includes."
        photos={[STOCK.brideGoldVeil, STOCK.hairFlowers, STOCK.creamTexture]}
      />
      <nav aria-label="Groups" className="sticky top-[var(--header-h)] z-30 border-b border-line bg-[color-mix(in_oklab,var(--c-bg)_90%,transparent)] backdrop-blur-lg">
        <div className="container-site -mx-0 flex gap-2 overflow-x-auto py-3 no-scrollbar">
          {groups.map((g) => (
            <Link key={g.key} href={`#${g.slug}`} className="shrink-0 rounded-full px-4 py-2 text-[0.88rem] text-ink/80 ring-1 ring-line hover:bg-blush hover:text-primary">
              {g.name} <span className="text-muted tabular-nums">{g.categories.length}</span>
            </Link>
          ))}
        </div>
      </nav>
      {groups.map((g, gi) => {
        const Icon = iconFor(g.icon);
        return (
          <section key={g.key} id={g.slug} style={groupStyle(g.key)} className="section-y scroll-mt-[calc(var(--header-h)+70px)] border-b border-line bg-bg">
            <div className="container-site flex flex-col gap-8">
              <div data-reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div className="flex items-start gap-4">
                  <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-full bg-[var(--g)] text-white">
                    <Icon aria-hidden="true" className="size-6" strokeWidth={1.3} />
                  </span>
                  <div className="flex flex-col gap-2">
                    <h2 className="text-h2 text-[var(--g)]">{g.name}</h2>
                    <p className="max-w-2xl text-muted">{g.text}</p>
                  </div>
                </div>
                <p className="font-display text-[1.1rem] text-accent-text italic">
                  {g.categories.reduce((a, c) => a + c.count, 0)} services
                </p>
              </div>
              <ul className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {g.categories.map((c) => (
                  <li key={c.slug}>
                    <CategoryCard category={c} className="h-full" />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      })}
      <CtaBand data={SECTIONS.ctaBand.defaults} ctx={{ contact: chrome.contact }} />
    </>
  );
}
