/**
 * Seeds the 30 service categories and their services from src/lib/catalogue/catalogue-data.js.
 * Idempotent: existing rows (matched by slug) are left exactly as the admin edited them.
 * Every row is validated with the same Zod schema the admin API uses.
 */
import { CATEGORIES } from "../src/lib/catalogue/catalogue-data.js";
import { describeService } from "../src/lib/catalogue/describe.js";
import { GROUP_KEYS } from "../src/lib/catalogue/groups.js";
import { categorySchema, serviceSchema, slugify } from "../src/lib/validation/catalogue.js";

const groupOrder = (g) => GROUP_KEYS.indexOf(g);

export async function seedServices(db, log) {
  const catIds = new Map();
  let created = 0;
  // 1) categories
  for (const [i, c] of CATEGORIES.entries()) {
    const data = categorySchema.parse({
      name: c.name,
      slug: c.slug,
      group: c.group,
      tagline: c.tagline,
      intro: c.intro,
      faqs: [],
      imageId: null,
      status: "PUBLISHED",
      seo: {
        title: `${c.name} at Home | Avni Glam`,
        description: `${c.tagline} Book ${c.name.toLowerCase()} at home with Avni Glam.`.slice(0, 170),
        noindex: false,
      },
    });
    const row = await db.serviceCategory.upsert({
      where: { slug: data.slug },
      update: {},
      create: { ...data, order: groupOrder(c.group) * 100 + i },
    });
    catIds.set(c.slug, row.id);
  }

  // 2) services in their home category
  const serviceIds = new Map();
  const links = [];
  for (const c of CATEGORIES) {
    for (const [order, entry] of c.services.entries()) {
      if (typeof entry === "string") {
        links.push({ category: c.slug, service: entry.slice(1) });
        continue;
      }
      const [name, priceFrom, summary, opt = {}] = entry;
      const slug = opt.slug ?? slugify(name);
      const d = c.defaults;
      const data = serviceSchema.parse({
        name,
        slug,
        categoryId: catIds.get(c.slug),
        alsoIn: [],
        summary,
        description: describeService(name, summary, c, opt.description),
        benefits: opt.benefits ?? d.benefits,
        includes: opt.includes ?? d.includes,
        suitableFor: opt.suitableFor ?? d.suitableFor,
        preparation: d.preparation,
        aftercare: d.aftercare,
        duration: opt.duration ?? d.duration,
        priceFrom,
        priceNote: "Starting price. Final price is confirmed on call before your visit.",
        showPrice: true,
        faqs: [],
        featured: Boolean(opt.featured),
        isPackage: Boolean(opt.isPackage),
        status: "PUBLISHED",
        seo: {
          title: `${name} at Home | Avni Glam`,
          description: `${summary} Book ${name.toLowerCase()} at home with Avni Glam.`.slice(0, 170),
          noindex: false,
        },
        imageId: null,
        gallery: [],
      });
      const { alsoIn: _a, gallery: _g, ...columns } = data;
      const existing = await db.service.findUnique({ where: { slug }, select: { id: true } });
      const row =
        existing ??
        (await db.service.create({
          data: { ...columns, order, publishedAt: new Date() },
          select: { id: true },
        }));
      if (!existing) created++;
      serviceIds.set(slug, row.id);
    }
  }

  // 3) "also listed in" links (one page per service, no duplicates)
  for (const { category, service } of links) {
    const id = serviceIds.get(service);
    if (!id) throw new Error(`catalogue-data: "@${service}" in ${category} does not match any service slug`);
    await db.service.update({
      where: { id },
      data: { alsoIn: { connect: { id: catIds.get(category) } } },
    });
  }
  log("services", `${CATEGORIES.length} categories, ${serviceIds.size} services (${created} new), ${links.length} cross-listings`);
}
