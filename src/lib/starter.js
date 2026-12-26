import { FAQS } from "../../prisma/seed-content.js";
import { MANAGED_PAGES } from "../../prisma/seed-pages.js";
import { CATEGORIES } from "./catalogue/catalogue-data.js";
import { describeService } from "./catalogue/describe.js";
import { GROUP_KEYS } from "./catalogue/groups.js";
import { MENU_DEFAULTS } from "./settings/menus.js";
import { slugify } from "./validation/catalogue.js";

/**
 * The site's starting content straight from the code, in the shapes the public pages read. Used ONLY
 * while no database is connected (DATABASE_URL is empty, or is a laptop address on Vercel), so a new deployment shows the full site instead
 * of a half-empty one. Once a database is connected this is never used, not even during an outage: old
 * starting prices must not replace the owner's own. Sample testimonials are left out on purpose.
 */
export function noDatabase() {
  const value = process.env.DATABASE_URL;
  if (!value) return true;
  // .env.local pasted into Vercel: "this computer" is Vercel's own server there, which has no database.
  return Boolean(process.env.VERCEL) && /@(localhost|127\.0\.0\.1|\[::1\])(?=[:/]|$)/i.test(value);
}

let built = null;
function build() {
  const cats = CATEGORIES.map((c, i) => ({ ...c, id: `starter-${c.slug}`, order: GROUP_KEYS.indexOf(c.group) * 100 + i })).sort(
    (a, b) => a.order - b.order,
  );
  const linked = new Map(); // service slug -> other categories that list it
  for (const c of cats)
    for (const s of c.services) if (typeof s === "string") linked.set(s.slice(1), [...(linked.get(s.slice(1)) ?? []), c.slug]);
  const services = cats.flatMap((c) =>
    c.services.flatMap((entry, order) => {
      if (typeof entry === "string") return [];
      const [name, priceFrom, summary, opt = {}] = entry;
      const slug = opt.slug ?? slugify(name);
      const d = c.defaults;
      return {
        id: `starter-${slug}`,
        name,
        slug,
        summary,
        duration: opt.duration ?? d.duration,
        priceFrom,
        showPrice: true,
        featured: Boolean(opt.featured),
        isPackage: Boolean(opt.isPackage),
        order,
        image: null,
        category: { slug: c.slug, name: c.name, group: c.group, order: c.order },
        categorySlugs: [c.slug, ...(linked.get(slug) ?? [])],
        description: describeService(name, summary, c, opt.description),
        benefits: opt.benefits ?? d.benefits,
        includes: opt.includes ?? d.includes,
        suitableFor: opt.suitableFor ?? d.suitableFor,
        preparation: d.preparation,
        aftercare: d.aftercare,
        priceNote: "Starting price. Final price is confirmed on call before your visit.",
        faqs: [],
        seo: {},
        gallery: [],
      };
    }),
  );
  const categories = cats.map((c) => {
    const list = services.filter((s) => s.categorySlugs.includes(c.slug));
    const { id, slug, name, group, tagline, intro, order } = c;
    return { id, slug, name, group, tagline, intro, order, image: null, count: list.length, sample: list.slice(0, 4).map((s) => s.name) };
  });
  return { categories, services };
}

export const starterCatalogue = () => (built ??= build());

export function starterCategory(slug) {
  const { categories, services } = starterCatalogue();
  const c = categories.find((x) => x.slug === slug);
  if (!c) return null;
  const own = services.filter((s) => s.category.slug === slug);
  const also = services.filter((s) => s.category.slug !== slug && s.categorySlugs.includes(slug));
  const rest = categories.filter((x) => x.slug !== slug).map((x) => ({ ...x, _count: { services: x.count } }));
  const related = [...rest.filter((x) => x.group === c.group), ...rest.filter((x) => x.group !== c.group)].slice(0, 12);
  return { ...c, guide: "", faqs: [], seo: {}, content: null, services: [...own, ...also], related };
}

export function starterService(slug) {
  const { services } = starterCatalogue();
  const s = services.find((x) => x.slug === slug);
  if (!s) return null;
  const others = services.filter((x) => x.slug !== slug);
  const same = others.filter((x) => x.categorySlugs.includes(s.category.slug));
  const group = others.filter((x) => !same.includes(x) && x.category.group === s.category.group);
  return { ...s, related: [...same, ...(same.length < 4 ? group : [])].slice(0, 8) };
}

export const starterMenu = (location) =>
  (MENU_DEFAULTS[location] ?? []).map((m, i) => ({ newTab: false, meta: null, ...m, id: `starter-${location}-${i}`, children: [] }));

export const starterFaqs = () => FAQS.map(([topic, question, answer], i) => ({ id: `starter-${i}`, topic, question, answer }));

export const starterPage = (slug) => MANAGED_PAGES.find((p) => p.slug === slug) ?? null;
export const starterPageSlugs = () => MANAGED_PAGES.map((p) => p.slug);
