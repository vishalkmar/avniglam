import { describe, expect, it, vi } from "vitest";

import { createSession } from "@/lib/auth/session";
import { EMPTY_CATEGORY_CONTENT, readCategoryContent } from "@/lib/catalogue/categoryContent";
import { GROUPS, groupStyle, mergeGroups } from "@/lib/catalogue/groups";
import { db } from "@/lib/db";
import { TEMPLATES, templateProblem } from "@/lib/pages-shared";
import { SECTIONS, templatesOf } from "@/lib/sections/registry";
import { groupsSchema, SETTING_DEFAULTS } from "@/lib/settings/schemas";
import { categorySchema } from "@/lib/validation/catalogue";

import { makeUser } from "../helpers.js";

/** Phase 12: the category template, each category's own page settings, its Services tab and the groups. */

const cookieJar = { access: "" };
vi.mock("next/headers", async (orig) => ({
  ...(await orig()),
  cookies: async () => ({ get: (name) => (name.endsWith("gi_at") ? { value: cookieJar.access } : undefined) }),
}));
async function asAdmin() {
  const { user } = await makeUser({ role: "EDITOR" });
  await db.adminUser.update({ where: { id: user.id }, data: { mfaSetupAt: new Date() } });
  cookieJar.access = (await createSession(user)).accessToken;
}
const ORIGIN = "http://localhost:3000";
const req = (method, body) => new Request(`${ORIGIN}/api/admin/x`, { method, headers: { "content-type": "application/json", origin: ORIGIN }, body: body ? JSON.stringify(body) : undefined });
const ctx = (id) => ({ params: Promise.resolve({ id }) });
const stamp = Date.now().toString(36);

describe("category template and page settings", () => {
  it("the template keeps its service list; category blocks stay on the category template", () => {
    expect(TEMPLATES.category.layout).toContain("categoryServices");
    for (const t of TEMPLATES.category.layout) expect(SECTIONS[t], t).toBeTruthy();
    expect(templateProblem("category", [{ type: "categoryBanner" }], templatesOf)).toMatch(/main block/);
    expect(templateProblem("faq", [{ type: "faqList" }, { type: "categoryFaq" }], templatesOf)).toMatch(/another page/);
  });

  it("page settings: empty by default, colours are hex, only allowed blocks, a broken stored block is dropped", () => {
    expect(categorySchema.parse({ name: "X", slug: "x-y", group: "HAIR" }).content).toEqual(EMPTY_CATEGORY_CONTENT);
    const base = { name: "X", slug: "x-y", group: "HAIR" };
    expect(categorySchema.safeParse({ ...base, content: { tint: "red" } }).success).toBe(false);
    expect(categorySchema.safeParse({ ...base, content: { hide: ["categoryServices"] } }).success).toBe(false);
    expect(categorySchema.safeParse({ ...base, content: { extra: [{ type: "heroCarousel", data: {} }] } }).success).toBe(false);
    expect(categorySchema.safeParse({ ...base, content: { title: "<b>x</b>" } }).success).toBe(false);
    const ok = categorySchema.parse({ ...base, content: { hide: ["categoryFaq"], extra: [{ type: "quote", data: SECTIONS.quote.defaults }] } });
    expect(ok.content.extra[0].isVisible).toBe(true);
    const stored = readCategoryContent({ title: "Glow", extra: [{ type: "quote", data: SECTIONS.quote.defaults }, { type: "video", data: { url: "https://evil.example/x" } }] });
    expect(stored.title).toBe("Glow");
    expect(stored.extra.map((b) => b.type)).toEqual(["quote"]);
    expect(readCategoryContent(null)).toEqual(EMPTY_CATEGORY_CONTENT);
  });
});

describe("rich text is cleaned when a page draft is saved", () => {
  it("script tags never reach the database", async () => {
    const { pageDraftSchema } = await import("@/lib/validation/pages");
    const out = pageDraftSchema.parse({ title: "T", seo: { title: "", description: "", noindex: false, ogImageId: null }, sections: [{ type: "richText", isVisible: true, data: { ...SECTIONS.richText.defaults, html: "<p>ok</p><script>alert(1)</script><img src=x onerror=alert(1)>" } }] });
    expect(out.sections[0].data.html).toBe("<p>ok</p>");
  });
});

describe("service groups", () => {
  it("defaults change nothing; names, order and colours follow the setting; colours go through CSS variables", () => {
    const same = mergeGroups(SETTING_DEFAULTS.groups);
    expect(same.map((g) => [g.key, g.name, g.tint])).toEqual(GROUPS.map((g) => [g.key, g.name, g.tint]));
    const changed = mergeGroups({ ...SETTING_DEFAULTS.groups, HAIR: { ...SETTING_DEFAULTS.groups.HAIR, name: "Hair Studio", order: 0, tint: "#112233" }, FACE_SKIN: { ...SETTING_DEFAULTS.groups.FACE_SKIN, order: 1 } });
    expect(changed[0]).toMatchObject({ key: "HAIR", name: "Hair Studio", tint: "#112233" });
    expect(groupStyle("HAIR")["--g"]).toBe("var(--grp-hair, #7F4E1D)");
    expect(groupsSchema.safeParse({ ...SETTING_DEFAULTS.groups, HAIR: { ...SETTING_DEFAULTS.groups.HAIR, tint: "blue" } }).success).toBe(false);
    expect(groupsSchema.safeParse({ ...SETTING_DEFAULTS.groups, HAIR: { ...SETTING_DEFAULTS.groups.HAIR, icon: "nope" } }).success).toBe(false);
  });
});

describe("a category's Services tab and delete", () => {
  it("orders, also-shows, moves and trashes services; saving keeps the page settings with clean rich text", async () => {
    await asAdmin();
    const services = await import("@/app/api/admin/categories/[id]/services/route");
    const one = await import("@/app/api/admin/categories/[id]/route");
    const a = await db.serviceCategory.create({ data: { name: `A ${stamp}`, slug: `cat-a-${stamp}`, group: "HAIR", status: "PUBLISHED" } });
    const b = await db.serviceCategory.create({ data: { name: `B ${stamp}`, slug: `cat-b-${stamp}`, group: "HAIR", status: "PUBLISHED" } });
    const mk = (name, categoryId) => db.service.create({ data: { name, slug: `${name.toLowerCase()}-${stamp}`, categoryId, status: "PUBLISHED" } });
    const s1 = await mk("One", a.id);
    const s2 = await mk("Two", a.id);
    const s3 = await mk("Three", b.id);

    expect((await services.POST(req("POST", { action: "order", ids: [s2.id, s1.id] }), ctx(a.id))).status).toBe(200);
    expect((await db.service.findUnique({ where: { id: s2.id } })).order).toBe(0);
    expect((await services.POST(req("POST", { action: "order", ids: [s3.id] }), ctx(a.id))).status).toBe(400);

    expect((await services.POST(req("POST", { action: "link", serviceId: s3.id }), ctx(a.id))).status).toBe(200);
    let list = await (await services.GET(req("GET"), ctx(a.id))).json();
    expect(list.linked.map((s) => s.id)).toEqual([s3.id]);
    expect((await services.POST(req("POST", { action: "link", serviceId: s1.id }), ctx(a.id))).status).toBe(400);
    expect((await services.POST(req("POST", { action: "unlink", serviceId: s3.id }), ctx(a.id))).status).toBe(200);

    expect((await services.POST(req("POST", { action: "move", ids: [s1.id], to: b.id }), ctx(a.id))).status).toBe(200);
    expect((await db.service.findUnique({ where: { id: s1.id } })).categoryId).toBe(b.id);

    expect((await one.DELETE(req("DELETE"), ctx(a.id))).status).toBe(400);
    expect((await services.POST(req("POST", { action: "trash", ids: [s2.id] }), ctx(a.id))).status).toBe(200);
    expect((await db.service.findUnique({ where: { id: s2.id } })).deletedAt).not.toBeNull();
    expect(await db.redirect.findUnique({ where: { fromPath: `/service/two-${stamp}` } })).toMatchObject({ toPath: "/services" });
    expect((await one.DELETE(req("DELETE"), ctx(a.id))).status).toBe(200);

    const editor = await (await one.GET(req("GET"), ctx(b.id))).json();
    const body = { ...editor.category, content: { ...editor.category.content, title: "B *page*", extra: [{ type: "richText", isVisible: true, data: { ...SECTIONS.richText.defaults, html: '<p>Hi<script>alert(1)</script></p>' } }] } };
    expect((await one.PUT(req("PUT", body), ctx(b.id))).status).toBe(200);
    const saved = await db.serviceCategory.findUnique({ where: { id: b.id } });
    expect(saved.content.title).toBe("B *page*");
    expect(saved.content.extra[0].data.html).not.toMatch(/script/);
  });
});
