import { describe, expect, it, vi } from "vitest";

import { createSession } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { parseSection, SECTIONS } from "@/lib/sections/registry";
import { pageCreateSchema, pageSlugSchema } from "@/lib/validation/pageAdmin";

import { makeUser } from "../helpers.js";

/** Phase 10: create, copy, rename (with redirect), unpublish, delete and restore pages; new section types. */

const cookieJar = { access: "" };
vi.mock("next/headers", async (orig) => ({
  ...(await orig()),
  cookies: async () => ({ get: (name) => (name.endsWith("gi_at") ? { value: cookieJar.access } : undefined) }),
}));
async function as(role) {
  const { user } = await makeUser({ role });
  await db.adminUser.update({ where: { id: user.id }, data: { mfaSetupAt: new Date() } });
  cookieJar.access = (await createSession(user)).accessToken;
}
const ORIGIN = "http://localhost:3000";
const req = (method, body) => new Request(`${ORIGIN}/api/admin/pages`, { method, headers: { "content-type": "application/json", origin: ORIGIN }, body: body ? JSON.stringify(body) : undefined });
const ctx = (id) => ({ params: Promise.resolve({ id }) });
const stamp = Date.now().toString(36);

describe("page addresses", () => {
  it("lowercase words only; fixed site addresses are refused", () => {
    expect(pageSlugSchema.safeParse("bridal-offers").success).toBe(true);
    expect(pageSlugSchema.safeParse("legal-refunds").success).toBe(true);
    for (const bad of ["services", "contact", "admin", "home", "Bridal Offers", "a/b", "../x", ""]) expect(pageSlugSchema.safeParse(bad).success, bad).toBe(false);
    expect(pageCreateSchema.safeParse({ title: "<b>x</b>", slug: "x" }).success).toBe(false);
  });
});

describe("pages API", () => {
  it("creates a blank page unpublished, copies a page, renames with a redirect, unpublishes, deletes and restores", async () => {
    await as("SUPER_ADMIN");
    const list = await import("@/app/api/admin/pages/route");
    const one = await import("@/app/api/admin/pages/[id]/route");

    const created = await list.POST(req("POST", { title: "Bridal offers", slug: `offers-${stamp}`, addToMenu: true }));
    expect(created.status).toBe(201);
    const { id } = await created.json();
    const page = await db.page.findUnique({ where: { id }, include: { sections: true } });
    expect(page.status).toBe("DRAFT");
    expect(page.sections.map((s) => s.type).sort()).toEqual(["pageHero", "richText"]);
    const menu = await db.menuItem.findFirst({ where: { href: `/offers-${stamp}` } });
    expect(menu).toMatchObject({ location: "HEADER", isVisible: false });

    expect((await list.POST(req("POST", { title: "Again", slug: `offers-${stamp}` }))).status).toBe(400);

    const copy = await (await list.POST(req("POST", { title: "Copy", slug: `copy-${stamp}`, from: id }))).json();
    expect((await db.section.count({ where: { pageId: copy.id } }))).toBe(page.sections.length);

    const renamed = await one.PATCH(req("PATCH", { slug: `bridal-${stamp}` }), ctx(id));
    expect(renamed.status).toBe(200);
    expect(await db.redirect.findUnique({ where: { fromPath: `/offers-${stamp}` } })).toMatchObject({ toPath: `/bridal-${stamp}` });
    expect((await db.menuItem.findUnique({ where: { id: menu.id } })).href).toBe(`/bridal-${stamp}`);
    expect((await one.PATCH(req("PATCH", { slug: "legal-x" }), ctx(id))).status).toBe(400);

    await db.page.update({ where: { id }, data: { status: "PUBLISHED" } });
    expect((await one.PATCH(req("PATCH", { unpublish: true }), ctx(id))).status).toBe(200);
    expect((await db.page.findUnique({ where: { id } })).status).toBe("DRAFT");

    expect((await one.DELETE(req("DELETE"), ctx(id))).status).toBe(200);
    const gone = await db.page.findUnique({ where: { id } });
    expect(gone.deletedAt).not.toBeNull();
    expect(gone.slug).not.toBe(`bridal-${stamp}`);

    const trash = await import("@/app/api/admin/trash/route");
    const restored = await trash.POST(new Request(`${ORIGIN}/api/admin/trash`, { method: "POST", headers: { "content-type": "application/json", origin: ORIGIN }, body: JSON.stringify({ type: "page", id }) }));
    expect(restored.status).toBe(200);
    expect(await db.page.findUnique({ where: { id } })).toMatchObject({ deletedAt: null, slug: `bridal-${stamp}`, status: "DRAFT" });
  });

  it("the home page can be neither renamed, unpublished nor deleted; an editor cannot delete without rights", async () => {
    await as("SUPER_ADMIN");
    const one = await import("@/app/api/admin/pages/[id]/route");
    const home = await db.page.upsert({ where: { slug: "home" }, update: {}, create: { slug: "home", title: "Home", status: "PUBLISHED" } });
    expect((await one.PATCH(req("PATCH", { slug: "start" }), ctx(home.id))).status).toBe(400);
    expect((await one.PATCH(req("PATCH", { unpublish: true }), ctx(home.id))).status).toBe(400);
    expect((await one.DELETE(req("DELETE"), ctx(home.id))).status).toBe(400);
    await as("VIEWER");
    const list = await import("@/app/api/admin/pages/route");
    expect((await list.POST(req("POST", { title: "Nope", slug: `nope-${stamp}` }))).status).toBe(403);
  });
});

describe("two people editing one page", () => {
  it("a save based on an older draft than someone else's is refused (409); one's own is fine", async () => {
    const one = await import("@/app/api/admin/pages/[id]/route");
    await as("EDITOR");
    const list = await import("@/app/api/admin/pages/route");
    const { id } = await (await list.POST(req("POST", { title: "Shared", slug: `shared-${stamp}` }))).json();
    const body = (await (await one.GET(req("GET"), ctx(id))).json()).page.content;
    const put = (base) => one.PUT(new Request(`${ORIGIN}/api/admin/pages/${id}`, { method: "PUT", headers: { "content-type": "application/json", origin: ORIGIN, ...(base ? { "x-draft-base": base } : {}) }, body: JSON.stringify(body) }), ctx(id));
    const first = await (await put(null)).json(); // editor A
    const aBase = first.page.draftAt;
    expect((await put(aBase)).status).toBe(200); // A again, own draft
    await as("EDITOR"); // editor B saves a newer draft
    expect((await put(null)).status).toBe(200);
    await as("EDITOR"); // a third person still holding A's old base
    expect((await put(aBase)).status).toBe(409);
  });
});

describe("building block sections", () => {
  it("defaults are valid; video links are YouTube or Vimeo only; team starts empty (no invented people)", () => {
    for (const t of ["featureGrid", "video", "team", "priceList", "banner", "spacer", "divider", "quote", "mapBlock", "contactStrip"])
      expect(parseSection(t, SECTIONS[t].defaults).success, t).toBe(true);
    expect(parseSection("video", { ...SECTIONS.video.defaults, url: "https://www.youtube.com/watch?v=abc123DEF" }).success).toBe(true);
    expect(parseSection("video", { ...SECTIONS.video.defaults, url: "https://evil.example/x.mp4" }).success).toBe(false);
    expect(SECTIONS.team.defaults.items).toEqual([]);
    expect(parseSection("banner", { ...SECTIONS.banner.defaults, cta: { text: "x", href: "javascript:alert(1)" } }).success).toBe(false);
  });

  it("rich text takes an optional library photo, placed right by default; old rows without it still parse", () => {
    const old = parseSection("richText", { eyebrow: "", title: "", html: "<p>x</p>" });
    expect(old.success).toBe(true);
    expect(old.data.imagePlace).toBe("right");
    expect(old.data.imageId).toBe(null);
    expect(parseSection("richText", { ...SECTIONS.richText.defaults, imagePlace: "middle" }).success).toBe(false);
    expect(parseSection("richText", { ...SECTIONS.richText.defaults, imageId: "not-an-id" }).success).toBe(false);
  });

  it("video links become privacy-friendly embeds", async () => {
    const { videoSource } = await import("@/components/sections/LiteVideo");
    expect(videoSource("https://youtu.be/abc123DEF").embed).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\/abc123DEF/);
    expect(videoSource("https://vimeo.com/123456").embed).toMatch(/^https:\/\/player\.vimeo\.com\/video\/123456/);
    expect(videoSource("https://example.com/x")).toBeNull();
  });
});

describe("phase 16: scheduled publish, publish all, change count", () => {
  it("a scheduled draft goes live once its time has passed; publish all publishes every draft", async () => {
    await as("EDITOR");
    const list = await import("@/app/api/admin/pages/route");
    const one = await import("@/app/api/admin/pages/[id]/route");
    const all = await import("@/app/api/admin/pages/publish-all/route");
    const { publishDuePages, countChanges } = await import("@/lib/admin/pages");
    const { id } = await (await list.POST(req("POST", { title: "Later", slug: `later-${stamp}` }))).json();
    expect((await one.PATCH(req("PATCH", { publishAt: new Date(Date.now() + 3_600_000).toISOString() }), ctx(id))).status).toBe(400); // no draft yet
    const content = (await (await one.GET(req("GET"), ctx(id))).json()).page.content;
    content.title = "Later page";
    const saved = await (await one.PUT(new Request(`${ORIGIN}/api/admin/pages/${id}`, { method: "PUT", headers: { "content-type": "application/json", origin: ORIGIN }, body: JSON.stringify(content) }), ctx(id))).json();
    expect(saved.page.changes).toBeGreaterThan(0);
    expect((await one.PATCH(req("PATCH", { publishAt: "2020-01-01T00:00:00Z" }), ctx(id))).status).toBe(400); // past
    expect((await one.PATCH(req("PATCH", { publishAt: new Date(Date.now() + 3_600_000).toISOString() }), ctx(id))).status).toBe(200);
    expect((await publishDuePages()).done).not.toContain(`later-${stamp}`);
    await db.page.update({ where: { id }, data: { publishAt: new Date(Date.now() - 1000) } });
    expect((await publishDuePages()).done).toContain(`later-${stamp}`);
    expect(await db.page.findUnique({ where: { id } })).toMatchObject({ status: "PUBLISHED", title: "Later page", publishAt: null, draftData: null });

    const b = await (await list.POST(req("POST", { title: "Batch", slug: `batch-${stamp}` }))).json();
    const c2 = (await (await one.GET(req("GET"), ctx(b.id))).json()).page.content;
    await one.PUT(new Request(`${ORIGIN}/api/admin/pages/${b.id}`, { method: "PUT", headers: { "content-type": "application/json", origin: ORIGIN }, body: JSON.stringify(c2) }), ctx(b.id));
    const res = await (await all.POST(req("POST", {}))).json();
    expect(res.done).toContain("Batch");
    expect(countChanges({ title: "a", seo: {}, sections: [] }, null)).toBe(0);
    expect(countChanges({ title: "a", seo: {}, sections: [{ type: "x", isVisible: true, data: {} }] }, { title: "b", seo: {}, sections: [] })).toBe(2);
  });
});
