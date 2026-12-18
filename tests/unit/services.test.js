import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { createSession } from "@/lib/auth/session";
import { CATEGORIES } from "@/lib/catalogue/catalogue-data";
import { GROUP_KEYS } from "@/lib/catalogue/groups";
import { db } from "@/lib/db";
import { formatRupees } from "@/lib/format";
import { __resetMemoryLimits } from "@/lib/security/rateLimit";
import { categorySchema, serviceSchema, slugify } from "@/lib/validation/catalogue";
import { whatsappHref } from "@/lib/whatsapp";

import { makeUser } from "../helpers.js";

/** Service catalogue: starting data, schemas, admin API (permissions, redirects, cross-listing), public reads. */

const cookieJar = { access: "" };
vi.mock("next/headers", async (orig) => ({
  ...(await orig()),
  cookies: async () => ({
    get: (name) => (name.endsWith("gi_at") ? { value: cookieJar.access } : undefined),
  }),
}));

const ORIGIN = "http://localhost:3000";
const stamp = Date.now().toString(36);
const req = (method, body) =>
  new Request(`${ORIGIN}/x`, {
    method,
    headers: { "content-type": "application/json", origin: ORIGIN },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
const ctx = (id) => ({ params: Promise.resolve({ id }) });

async function as(role) {
  const { user } = await makeUser({ role });
  await db.adminUser.update({ where: { id: user.id }, data: { mfaSetupAt: new Date() } });
  cookieJar.access = (await createSession(user)).accessToken;
  return user;
}
beforeEach(() => __resetMemoryLimits());

describe("starting catalogue data", () => {
  const own = CATEGORIES.flatMap((c) => c.services.filter((s) => typeof s !== "string").map((s) => ({ slug: s[3]?.slug ?? slugify(s[0]), cat: c.slug })));
  const refs = CATEGORIES.flatMap((c) => c.services.filter((s) => typeof s === "string").map((s) => s.slice(1)));

  it("has all 30 categories, in the six groups, with unique slugs", () => {
    expect(CATEGORIES).toHaveLength(30);
    expect(new Set(CATEGORIES.map((c) => c.slug)).size).toBe(30);
    for (const c of CATEGORIES) expect(GROUP_KEYS, c.slug).toContain(c.group);
  });

  it("one page per service: no duplicate slugs, and every cross-listing points at a real service", () => {
    expect(new Set(own.map((s) => s.slug)).size).toBe(own.length);
    const slugs = new Set(own.map((s) => s.slug));
    for (const r of refs) expect(slugs.has(r), r).toBe(true);
  });

  it("every category and service passes the admin's own schema", () => {
    for (const c of CATEGORIES)
      expect(categorySchema.safeParse({ name: c.name, slug: c.slug, group: c.group, tagline: c.tagline, intro: c.intro }).success, c.slug).toBe(true);
    for (const c of CATEGORIES)
      for (const s of c.services.filter((x) => typeof x !== "string")) {
        const [name, priceFrom, summary, opt = {}] = s;
        const r = serviceSchema.safeParse({
          name,
          slug: opt.slug ?? slugify(name),
          categoryId: "cm0000000000000000000abcd",
          summary,
          priceFrom,
          benefits: opt.benefits ?? c.defaults.benefits,
          includes: opt.includes ?? c.defaults.includes,
          suitableFor: opt.suitableFor ?? c.defaults.suitableFor,
          duration: opt.duration ?? c.defaults.duration,
          preparation: c.defaults.preparation,
          aftercare: c.defaults.aftercare,
        });
        expect(r.success, `${c.slug}/${name}: ${r.error?.issues?.[0]?.message}`).toBe(true);
      }
  });
});

describe("helpers", () => {
  it("formats rupees the Indian way and builds safe WhatsApp links", () => {
    expect(formatRupees(124999)).toBe("₹1,24,999");
    expect(formatRupees(null)).toBe("");
    expect(whatsappHref("+91 98765-43210", "Hi & hello")).toBe("https://wa.me/919876543210?text=Hi%20%26%20hello");
    expect(whatsappHref("", "x")).toBe("");
  });
  it("service schema: price needs whole rupees, show-price needs a price, no markup", () => {
    const base = { name: "Glow", slug: "glow", categoryId: "cm0000000000000000000abcd" };
    expect(serviceSchema.parse({ ...base, priceFrom: "₹1,499" }).priceFrom).toBe(1499);
    expect(serviceSchema.safeParse({ ...base, priceFrom: 14.5 }).success).toBe(false);
    expect(serviceSchema.safeParse({ ...base, priceFrom: null, showPrice: true }).success).toBe(false);
    expect(serviceSchema.safeParse({ ...base, priceFrom: null, showPrice: false }).success).toBe(true);
    expect(serviceSchema.safeParse({ ...base, priceFrom: 1, name: "<img onerror=1>" }).success).toBe(false);
    expect(serviceSchema.safeParse({ ...base, priceFrom: 1, alsoIn: [base.categoryId] }).success).toBe(false);
  });
});

describe("services admin API", () => {
  let home;
  let extra;
  let list;
  let item;
  beforeAll(async () => {
    home = await db.serviceCategory.create({ data: { name: `Home ${stamp}`, slug: `home-cat-${stamp}`, group: "FACE_SKIN", status: "PUBLISHED" } });
    extra = await db.serviceCategory.create({ data: { name: `Extra ${stamp}`, slug: `extra-cat-${stamp}`, group: "PACKAGES", status: "PUBLISHED" } });
    list = await import("@/app/api/admin/services/route");
    item = await import("@/app/api/admin/services/[id]/route");
  });
  const body = (over = {}) => ({
    name: `Pearl Glow ${stamp}`,
    slug: `pearl-glow-${stamp}`,
    categoryId: home.id,
    alsoIn: [extra.id],
    summary: "A gentle glow facial.",
    priceFrom: 1299,
    duration: "60 min",
    status: "PUBLISHED",
    ...over,
  });

  it("a viewer cannot create; an editor creates, and the service is live in both categories", async () => {
    await as("VIEWER");
    expect((await list.POST(req("POST", body()))).status).toBe(403);
    await as("EDITOR");
    const res = await list.POST(req("POST", body()));
    expect(res.status).toBe(201);
    const { id } = await res.json();
    const { getCategoryPage, getServicePage } = await import("@/lib/catalogue/data");
    expect((await getServicePage(`pearl-glow-${stamp}`)).priceFrom).toBe(1299);
    expect((await getCategoryPage(`extra-cat-${stamp}`)).services.map((s) => s.id)).toContain(id);
    expect(await db.auditLog.findFirst({ where: { action: "service.create", entityId: id } })).not.toBeNull();
  });

  it("renaming the slug leaves a 301; deleting sends the old URL to its category", async () => {
    await as("EDITOR");
    const created = await (await list.POST(req("POST", body({ slug: `move-${stamp}`, name: `Move ${stamp}` })))).json();
    expect((await item.PUT(req("PUT", body({ slug: `moved-${stamp}`, name: `Move ${stamp}` })), ctx(created.id))).status).toBe(200);
    expect((await db.redirect.findUnique({ where: { fromPath: `/service/move-${stamp}` } })).toPath).toBe(`/service/moved-${stamp}`);
    expect((await item.DELETE(req("DELETE"), ctx(created.id))).status).toBe(200);
    expect((await db.redirect.findUnique({ where: { fromPath: `/service/moved-${stamp}` } })).toPath).toBe(`/services/home-cat-${stamp}`);
    // the chain collapses: the oldest URL now also goes to the category
    expect((await db.redirect.findUnique({ where: { fromPath: `/service/move-${stamp}` } })).toPath).toBe(`/services/home-cat-${stamp}`);
  });

  it("slug conflicts, deleted categories and other people's fields are refused", async () => {
    await as("EDITOR");
    const dup = await list.POST(req("POST", body()));
    expect(dup.status).toBe(400);
    expect((await dup.json()).fields.slug).toMatch(/already uses/);
    const ghost = await list.POST(req("POST", body({ slug: `ghost-${stamp}`, categoryId: "cm0000000000000000000abcd" })));
    expect(ghost.status).toBe(400);
    const extraField = await list.POST(req("POST", { ...body({ slug: `x-${stamp}` }), publishedAt: "2020-01-01" }));
    expect(extraField.status).toBe(400);
  });

  it("drafts never reach the public pages", async () => {
    await as("EDITOR");
    await list.POST(req("POST", body({ slug: `draft-${stamp}`, name: `Draft ${stamp}`, status: "DRAFT" })));
    const { getServicePage, getCatalogue } = await import("@/lib/catalogue/data");
    expect(await getServicePage(`draft-${stamp}`)).toBeNull();
    expect((await getCatalogue()).services.some((s) => s.slug === `draft-${stamp}`)).toBe(false);
  });
});

describe("default photos", () => {
  it("every service has its own photo, every category has its own, and every file exists", async () => {
    const { existsSync } = await import("node:fs");
    const { CATEGORIES } = await import("@/lib/catalogue/catalogue-data");
    const { CATEGORY_IMAGE, SERVICE_IMAGE } = await import("@/lib/stockImages");
    const { slugify } = await import("@/lib/validation/catalogue");
    const slugs = CATEGORIES.flatMap((c) => c.services.filter(Array.isArray).map((s) => s[3]?.slug ?? slugify(s[0])));
    const sources = slugs.map((slug) => SERVICE_IMAGE[slug]?.src);
    expect(slugs.filter((_, i) => !sources[i])).toEqual([]);
    expect(new Set(sources).size).toBe(slugs.length);
    const covers = CATEGORIES.map((c) => CATEGORY_IMAGE[c.slug]?.src);
    expect(new Set(covers).size).toBe(CATEGORIES.length);
    for (const src of [...sources, ...covers]) expect(existsSync(`public${src}`), src).toBe(true);
  });
});
