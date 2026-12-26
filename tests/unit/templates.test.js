import { describe, expect, it, vi } from "vitest";

import { createSession } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { TEMPLATES, templateProblem } from "@/lib/pages-shared";
import { parseSection, SECTIONS, templatesOf } from "@/lib/sections/registry";

import { TEMPLATE_PAGES } from "../../prisma/seed-pages.js";
import { makeUser } from "../helpers.js";

/** Phase 11: fixed routes drawn from template pages, their rules, and the contact form settings. */

const cookieJar = { access: "" };
vi.mock("next/headers", async (orig) => ({
  ...(await orig()),
  cookies: async () => ({ get: (name) => (name.endsWith("gi_at") ? { value: cookieJar.access } : undefined) }),
}));
async function asAdmin() {
  const { user } = await makeUser({ role: "SUPER_ADMIN" });
  await db.adminUser.update({ where: { id: user.id }, data: { mfaSetupAt: new Date() } });
  cookieJar.access = (await createSession(user)).accessToken;
}
const ORIGIN = "http://localhost:3000";
const req = (method, body) => new Request(`${ORIGIN}/api/admin/pages`, { method, headers: { "content-type": "application/json", origin: ORIGIN }, body: body ? JSON.stringify(body) : undefined });
const ctx = (id) => ({ params: Promise.resolve({ id }) });
const block = (type, data = {}) => ({ type, isVisible: true, data: { ...SECTIONS[type].defaults, ...data } });
const draft = (sections) => ({ title: "FAQ", seo: { title: "", description: "", noindex: false, ogImageId: null }, sections });

describe("template rules", () => {
  it("each template's layout has its main block, every block default is valid, and the seed matches", () => {
    for (const [slug, t] of Object.entries(TEMPLATES)) {
      expect(t.layout, slug).toContain(t.slot);
      expect(templateProblem(slug, t.layout.map((type) => ({ type })), templatesOf), slug).toBeNull();
      for (const type of t.layout) expect(parseSection(type, SECTIONS[type].defaults).success, type).toBe(true);
    }
    expect(TEMPLATE_PAGES.map((p) => p.slug).sort()).toEqual(Object.keys(TEMPLATES).sort());
    expect(TEMPLATE_PAGES.every((p) => p.kind === "TEMPLATE" && p.status === "PUBLISHED")).toBe(true);
  });

  it("the main block cannot be removed, and a template block cannot go elsewhere", () => {
    expect(templateProblem("faq", [{ type: "templateBanner" }], templatesOf)).toMatch(/main block/);
    expect(templateProblem("faq", [{ type: "faqList" }, { type: "servicesBrowser" }], templatesOf)).toMatch(/another page/);
    expect(templateProblem(null, [{ type: "contactDetails" }], templatesOf)).toMatch(/another page/);
    expect(templateProblem(null, [{ type: "sharedCta" }, { type: "richText" }], templatesOf)).toBeNull();
  });

  it("contact form settings: each field once, the name stays", () => {
    const base = SECTIONS.contactDetails.defaults;
    expect(parseSection("contactDetails", base).success).toBe(true);
    const noName = base.formFields.map((f) => (f.key === "name" ? { ...f, show: false } : f));
    expect(parseSection("contactDetails", { ...base, formFields: noName }).success).toBe(false);
    expect(parseSection("contactDetails", { ...base, formFields: [...base.formFields, base.formFields[1]] }).success).toBe(false);
    expect(parseSection("contactDetails", { ...base, tiles: ["phone", "fax"] }).success).toBe(false);
    expect(parseSection("contactDetails", { ...base, waClosing: "<b>hi</b>" }).success).toBe(false);
  });
});

describe("template pages in the admin", () => {
  it("save and publish keep the main block; a template cannot be renamed, unpublished or deleted", async () => {
    await asAdmin();
    const one = await import("@/app/api/admin/pages/[id]/route");
    const publish = await import("@/app/api/admin/pages/[id]/publish/route");
    const page =
      (await db.page.findUnique({ where: { slug: "faq" } })) ??
      (await db.page.create({ data: { slug: "faq", kind: "TEMPLATE", title: "FAQ", status: "PUBLISHED", publishedAt: new Date(), seo: {} } }));
    expect(page.kind).toBe("TEMPLATE");

    expect((await one.PUT(req("PUT", draft([block("templateBanner")])), ctx(page.id))).status).toBe(400);
    expect((await one.PUT(req("PUT", draft([block("faqList"), block("contactDetails")])), ctx(page.id))).status).toBe(400);
    const ok = await one.PUT(req("PUT", draft([block("templateBanner", { title: "Your *questions*" }), block("faqList"), block("richText", { html: "<p>More help</p>" })])), ctx(page.id));
    expect(ok.status).toBe(200);
    expect((await publish.POST(req("POST"), ctx(page.id))).status).toBe(200);
    const live = await db.section.findMany({ where: { pageId: page.id }, orderBy: { order: "asc" } });
    expect(live.map((s) => s.type)).toEqual(["templateBanner", "faqList", "richText"]);

    expect((await one.PATCH(req("PATCH", { slug: "questions" }), ctx(page.id))).status).toBe(400);
    expect((await one.PATCH(req("PATCH", { unpublish: true }), ctx(page.id))).status).toBe(400);
    expect((await one.DELETE(req("DELETE"), ctx(page.id))).status).toBe(400);
    expect((await db.page.findUnique({ where: { id: page.id } })).deletedAt).toBeNull();
  });

  it("a normal page cannot hold a template block, and publishing clears an old redirect from its address", async () => {
    await asAdmin();
    const list = await import("@/app/api/admin/pages/route");
    const one = await import("@/app/api/admin/pages/[id]/route");
    const publish = await import("@/app/api/admin/pages/[id]/publish/route");
    const slug = `reborn-${Date.now().toString(36)}`;
    await db.redirect.create({ data: { fromPath: `/${slug}`, toPath: "/about", statusCode: 301 } });
    const { id } = await (await list.POST(req("POST", { title: "Reborn", slug }))).json();
    expect((await one.PUT(req("PUT", draft([block("contactDetails")])), ctx(id))).status).toBe(400);
    expect((await one.PUT(req("PUT", draft([block("richText", { html: "<p>Hi</p>" }), block("sharedCta")])), ctx(id))).status).toBe(200);
    expect((await publish.POST(req("POST"), ctx(id))).status).toBe(200);
    expect(await db.redirect.findUnique({ where: { fromPath: `/${slug}` } })).toBeNull();
  });
});
