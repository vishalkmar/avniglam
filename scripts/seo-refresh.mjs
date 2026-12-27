/**
 * One-off: local search wording for the home page (SEO settings) and About, only where the text is still the
 * original default (anything the owner has written is left alone). Run on each database once.
 *   node --env-file=.env.local scripts/seo-refresh.mjs
 */
import { PrismaClient } from "@prisma/client";

const NEW = {
  "homeT": "Beauty Services at Home in Delhi | Avni Glam",
  "homeD": "Facials, waxing, threading, hair, makeup and bridal packages at home in Krishna Nagar, Jagat Puri and nearby Delhi. Book on WhatsApp with Avni Glam.",
  "aboutT": "About Avni Glam | Beauty Services at Home in Delhi",
  "aboutD": "Avni Glam brings facials, makeup, hair, waxing, nails and bridal care to your home in Krishna Nagar, Jagat Puri and nearby Delhi, with sealed products."
};
const OLD = {
  "homeT": "Avni Glam | Premium Beauty Services at Home",
  "homeD": "Facials, bridal and party makeup, hair, waxing, nails and beauty packages at your doorstep. Book an at-home beauty service with Avni Glam.",
  "aboutT": "About Avni Glam | Premium Beauty Services at Home",
  "aboutD": "Avni Glam brings professional beauty services to your home: facials, makeup, hair, waxing, nails and bridal care, with comfort, convenience and care."
};
const db = new PrismaClient();
const done = [];
try {
  const row = await db.siteSetting.findUnique({ where: { key: "seo" } });
  if (row?.value) {
    const v = { ...row.value };
    if (v.defaultTitle === OLD.homeT) (v.defaultTitle = NEW.homeT), done.push("home title");
    if (v.defaultDescription === OLD.homeD) (v.defaultDescription = NEW.homeD), done.push("home description");
    if (done.length) await db.siteSetting.update({ where: { key: "seo" }, data: { value: v } });
  }
  const about = await db.page.findUnique({ where: { slug: "about" } });
  if (about?.seo) {
    const seo = { ...about.seo };
    let changed = false;
    if (seo.title === OLD.aboutT) (seo.title = NEW.aboutT), (changed = true), done.push("about title");
    if (seo.description === OLD.aboutD) (seo.description = NEW.aboutD), (changed = true), done.push("about description");
    if (changed) await db.page.update({ where: { id: about.id }, data: { seo } });
  }
  // Category and service titles still equal to the original pattern are cleared, so the site builds the local
  // title ("Gold Facial at Home in Delhi"); a title the owner wrote is kept.
  for (const model of ["service", "serviceCategory"]) {
    const rows = await db[model].findMany({ where: { deletedAt: null }, select: { id: true, name: true, seo: true } });
    let n = 0;
    for (const r of rows) {
      if (r.seo?.title && r.seo.title === `${r.name} at Home | Avni Glam`) {
        await db[model].update({ where: { id: r.id }, data: { seo: { ...r.seo, title: "" } } });
        n++;
      }
    }
    if (n) done.push(`${n} ${model === "service" ? "service" : "category"} titles`);
  }
  console.log(done.length ? `Updated: ${done.join(", ")}` : "Nothing to update (texts already changed by the owner or done before).");
} finally {
  await db.$disconnect();
}
