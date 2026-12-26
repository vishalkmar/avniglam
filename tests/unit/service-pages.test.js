import { describe, expect, it, vi } from "vitest";

import { createSession } from "@/lib/auth/session";
import { EMPTY_SERVICE_CONTENT, readServiceContent } from "@/lib/catalogue/serviceContent";
import { db } from "@/lib/db";
import { TEMPLATES, templateProblem } from "@/lib/pages-shared";
import { SECTIONS, templatesOf } from "@/lib/sections/registry";
import { serviceSchema } from "@/lib/validation/catalogue";

import { makeUser } from "../helpers.js";

/** Phase 13: the service template, each service's own page settings, quick edit and bulk actions. */

const cookieJar = { access: "" };
vi.mock("next/headers", async (orig) => ({
  ...(await orig()),
  cookies: async () => ({ get: (name) => (name.endsWith("gi_at") ? { value: cookieJar.access } : undefined) }),
}));
async function asEditor() {
  const { user } = await makeUser({ role: "EDITOR" });
  await db.adminUser.update({ where: { id: user.id }, data: { mfaSetupAt: new Date() } });
  cookieJar.access = (await createSession(user)).accessToken;
}
const ORIGIN = "http://localhost:3000";
const req = (method, body) => new Request(`${ORIGIN}/api/admin/x`, { method, headers: { "content-type": "application/json", origin: ORIGIN }, body: body ? JSON.stringify(body) : undefined });
const ctx = (id) => ({ params: Promise.resolve({ id }) });
const stamp = Date.now().toString(36);

describe("service template and page settings", () => {
  it("the template keeps its details block; service blocks stay on the service template", () => {
    expect(TEMPLATES.service.layout).toContain("serviceDetails");
    for (const t of TEMPLATES.service.layout) expect(SECTIONS[t], t).toBeTruthy();
    expect(templateProblem("service", [{ type: "serviceHero" }], templatesOf)).toMatch(/main block/);
    expect(templateProblem(null, [{ type: "serviceHero" }], templatesOf)).toMatch(/another page/);
  });

  it("page settings: empty by default, badge and message are plain text, related and package lists are slugs", () => {
    const base = { name: "X", slug: "x-y", categoryId: "c" + "a".repeat(24), priceFrom: 100 };
    expect(serviceSchema.parse(base).content).toEqual(EMPTY_SERVICE_CONTENT);
    expect(serviceSchema.safeParse({ ...base, content: { badge: "<b>New</b>" } }).success).toBe(false);
    expect(serviceSchema.safeParse({ ...base, content: { related: ["Not A Slug"] } }).success).toBe(false);
    expect(serviceSchema.safeParse({ ...base, content: { hide: ["serviceDetails"] } }).success).toBe(false);
    expect(serviceSchema.safeParse({ ...base, content: { photoPosition: "left" } }).success).toBe(false);
    const ok = serviceSchema.parse({ ...base, content: { badge: "New", relatedMode: "chosen", related: ["gold-facial"], packageItems: ["basic-facial"], hide: ["serviceRelated"] } });
    expect(ok.content).toMatchObject({ badge: "New", relatedMode: "chosen" });
    expect(readServiceContent({ badge: "Hot", extra: [{ type: "video", data: { url: "https://evil.example/x" } }] })).toMatchObject({ badge: "Hot", extra: [] });
  });
});

describe("services table: quick edit and bulk actions", () => {
  it("quick edit goes through the full checks; bulk publish, popular and delete work", async () => {
    await asEditor();
    const one = await import("@/app/api/admin/services/[id]/route");
    const bulk = await import("@/app/api/admin/services/bulk/route");
    const cat = await db.serviceCategory.create({ data: { name: `Q ${stamp}`, slug: `q-cat-${stamp}`, group: "HAIR", status: "PUBLISHED" } });
    const a = await db.service.create({ data: { name: "Qa", slug: `qa-${stamp}`, categoryId: cat.id, status: "DRAFT", priceFrom: 500 } });
    const b = await db.service.create({ data: { name: "Qb", slug: `qb-${stamp}`, categoryId: cat.id, status: "DRAFT", priceFrom: 700 } });

    const ok = await one.PATCH(req("PATCH", { priceFrom: "1,299", duration: "45 min" }), ctx(a.id));
    expect(ok.status).toBe(200);
    expect(await db.service.findUnique({ where: { id: a.id } })).toMatchObject({ priceFrom: 1299, duration: "45 min" });
    expect((await one.PATCH(req("PATCH", { priceFrom: "abc" }), ctx(a.id))).status).toBe(400);
    expect((await one.PATCH(req("PATCH", { priceFrom: null }), ctx(a.id))).status).toBe(400); // price shown but empty
    expect(await db.revision.count({ where: { entity: "service", entityId: a.id } })).toBeGreaterThan(0);

    expect((await bulk.POST(req("POST", { ids: [a.id, b.id], action: "publish" }))).status).toBe(200);
    expect((await db.service.findMany({ where: { id: { in: [a.id, b.id] } } })).every((s) => s.status === "PUBLISHED" && s.publishedAt)).toBe(true);
    expect((await bulk.POST(req("POST", { ids: [b.id], action: "popular" }))).status).toBe(200);
    expect((await db.service.findUnique({ where: { id: b.id } })).featured).toBe(true);
    expect((await bulk.POST(req("POST", { ids: [a.id], action: "delete" }))).status).toBe(200);
    expect((await db.service.findUnique({ where: { id: a.id } })).deletedAt).not.toBeNull();
    expect((await bulk.POST(req("POST", { ids: [a.id], action: "explode" }))).status).toBe(400);
  });

  it("saving a service keeps its page settings and cleans rich text in its own blocks", async () => {
    await asEditor();
    const one = await import("@/app/api/admin/services/[id]/route");
    const cat = await db.serviceCategory.create({ data: { name: `R ${stamp}`, slug: `r-cat-${stamp}`, group: "HAIR", status: "PUBLISHED" } });
    const s = await db.service.create({ data: { name: "Rs", slug: `rs-${stamp}`, categoryId: cat.id, status: "DRAFT", priceFrom: 300 } });
    const editor = await (await one.GET(req("GET"), ctx(s.id))).json();
    const body = { ...editor.service, content: { ...editor.service.content, badge: "Bestseller", extra: [{ type: "richText", isVisible: true, data: { ...SECTIONS.richText.defaults, html: "<p>x</p><script>alert(1)</script>" } }] } };
    expect((await one.PUT(req("PUT", body), ctx(s.id))).status).toBe(200);
    const saved = await db.service.findUnique({ where: { id: s.id } });
    expect(saved.content.badge).toBe("Bestseller");
    expect(saved.content.extra[0].data.html).toBe("<p>x</p>");
  });
});
