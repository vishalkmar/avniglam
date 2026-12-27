import "server-only";

import { TAGS,tagWithLife } from "@/lib/cache";
import { getCatalogue } from "@/lib/catalogue/data";
import { getGroups } from "@/lib/catalogue/groups-server";
import { getFaqs } from "@/lib/content/data";
import { siteUrl } from "@/lib/env";
import { formatRupees } from "@/lib/format";
import { getSiteChrome } from "@/lib/site-chrome";
import { getSetting } from "@/lib/site-data";

const firstSentence = (text = "") => {
  const t = text.replace(/\s+/g, " ").trim();
  const m = /^(.+?[.!?])(\s|$)/.exec(t);
  return (m ? m[1] : t).slice(0, 240);
};
const line = (text) => text.replace(/\s+/g, " ").trim();

/**
 * /llms.txt (https://llmstxt.org): a plain-text summary of the business for AI assistants, built from the
 * same settings, catalogue and FAQs as the website, so it never goes stale. Prices only where the site shows them.
 */
export async function buildLlmsTxt() {
  "use cache";
  tagWithLife("hours", TAGS.services, TAGS.categories, TAGS.settings, TAGS.faqs);
  const url = siteUrl();
  const [chrome, { categories, services }, faqs, groups, social, seo] = await Promise.all([getSiteChrome(), getCatalogue(), getFaqs(), getGroups(), getSetting("social"), getSetting("seo")]);
  const { business, contact } = chrome;
  const a = business.address ?? {};
  const where = (business.areaList?.length ? business.areaList.join(", ") : "") + (a.city ? `, ${a.city}` : "");
  const out = [];
  out.push(`# ${business.name}`, "");
  out.push(`> ${line(seo?.defaultDescription || `${business.name} offers beauty services at home${where ? ` in ${where}` : ""}.`)}`, "");

  out.push("## Contact and booking", "");
  if (contact.phone) out.push(`- Phone: ${contact.phone}`);
  if (business.whatsapp) out.push(`- WhatsApp: https://wa.me/${business.whatsapp}`);
  if (contact.email) out.push(`- Email: ${contact.email}`);
  if (business.hours) out.push(`- Hours: ${line(business.hours)}`);
  out.push(`- Book online: ${url}/book (choose a service; the details open in WhatsApp and the team confirms the time)`);
  out.push(`- Contact page: ${url}/contact`);
  if (business.bookingNote) out.push(`- Note: ${line(business.bookingNote)}`);
  out.push("");

  out.push("## Areas served", "");
  if (business.areaList?.length) for (const area of business.areaList) out.push(`- ${area}${a.city && !area.includes(a.city) ? `, ${a.city}` : ""}`);
  if (business.serviceAreas) out.push(`- ${line(business.serviceAreas)}`);
  const address = [a.line1, a.line2, a.city, a.pin].filter(Boolean).join(", ");
  if (address) out.push(`- Based in: ${address}`);
  out.push("");

  if (categories.length) out.push("## Services", "");
  for (const g of groups) {
    const cats = categories.filter((c) => c.group === g.key);
    if (!cats.length) continue;
    out.push(`### ${g.name}`, "");
    for (const c of cats) {
      out.push(`- [${c.name}](${url}/services/${c.slug})${c.tagline ? `: ${line(c.tagline)}` : ""}`);
      for (const s of services.filter((x) => x.category.slug === c.slug)) {
        const price = s.showPrice && s.priceFrom != null ? `, from ${formatRupees(s.priceFrom)}` : "";
        const dur = s.duration ? `, ${s.duration}` : "";
        out.push(`  - [${s.name}](${url}/service/${s.slug})${s.summary ? `: ${firstSentence(s.summary)}` : ""}${dur}${price}`);
      }
    }
    out.push("");
  }

  if (faqs.length) {
    out.push("## Frequently asked questions", "");
    for (const f of faqs) out.push(`- ${line(f.question)} ${firstSentence(f.answer)}`);
    out.push(`- All questions: ${url}/faq`, "");
  }

  const profiles = [...Object.entries(social ?? {}).filter(([, v]) => typeof v === "string" && v.startsWith("https://")), ...(business.googleBusinessUrl ? [["Google Business Profile", business.googleBusinessUrl]] : [])];
  if (profiles.length) {
    out.push("## Official profiles", "");
    for (const [name, href] of profiles) out.push(`- ${name[0].toUpperCase()}${name.slice(1)}: ${href}`);
    out.push("");
  }

  out.push("## Optional", "");
  for (const [name, path] of [["About", "/about"], ["Privacy policy", "/legal/privacy"], ["Terms", "/legal/terms"], ["Cancellation policy", "/legal/cancellation"]]) out.push(`- [${name}](${url}${path})`);
  out.push("");
  return out.join("\n");
}
