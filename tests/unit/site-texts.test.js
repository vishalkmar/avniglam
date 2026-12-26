import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it, vi } from "vitest";

import { createSession } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { fill, makeT, placeholdersOf, TEXT_DEFAULTS, TEXT_GROUPS } from "@/lib/texts/defaults";
import { siteTextSchema } from "@/lib/validation/texts";

import { makeUser } from "../helpers.js";

/** Phase 7: every short site text has a default, is used by the site and can be changed safely. */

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
const req = (method, body) =>
  new Request(`${ORIGIN}/api/admin/site-texts`, { method, headers: { "content-type": "application/json", origin: ORIGIN }, body: body ? JSON.stringify(body) : undefined });

const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : /\.jsx?$/.test(f) ? [join(dir, f)] : []));

describe("site text catalogue", () => {
  it("every text has a known group, a label, and a default within its limit", () => {
    const groups = new Set(TEXT_GROUPS.map((g) => g.key));
    for (const [key, d] of Object.entries(TEXT_DEFAULTS)) {
      expect(groups.has(d.group), key).toBe(true);
      expect(d.label.length, key).toBeGreaterThan(2);
      expect(d.value.length, key).toBeLessThanOrEqual(d.max);
      expect(d.value, key).not.toMatch(/[<>]|glycerine|SLES|CAS number/i);
    }
  });

  it("every text is used somewhere on the website", () => {
    const code = walk("src")
      .filter((f) => !f.endsWith(join("texts", "defaults.js")))
      .map((f) => readFileSync(f, "utf8"))
      .join("\n");
    const unused = Object.keys(TEXT_DEFAULTS).filter((k) => !code.includes(`"${k}"`));
    expect(unused).toEqual([]);
  });

  it("fills placeholders, keeps unknown ones, and the owner's words win", () => {
    expect(fill("From {price}", { price: "₹599" })).toBe("From ₹599");
    expect(fill("Hi {brand}", {})).toBe("Hi {brand}");
    expect(placeholdersOf("Showing {shown} of {total}")).toEqual(["{shown}", "{total}"]);
    const t = makeT({ "btn.bookNow": "Book karo" });
    expect(t("btn.bookNow")).toBe("Book karo");
    expect(t("card.from", { price: "₹1,199" })).toBe("From ₹1,199");
  });
});

describe("site text validation", () => {
  it("keeps placeholders, refuses markup, unknown keys and extra placeholders; empty resets", () => {
    expect(siteTextSchema.safeParse({ key: "card.from", value: "Sirf {price}" }).success).toBe(true);
    expect(siteTextSchema.safeParse({ key: "card.from", value: "Sirf" }).success).toBe(false);
    expect(siteTextSchema.safeParse({ key: "card.from", value: "{price} {name}" }).success).toBe(false);
    expect(siteTextSchema.safeParse({ key: "btn.bookNow", value: "<b>Book</b>" }).success).toBe(false);
    expect(siteTextSchema.safeParse({ key: "btn.bookNow", value: "x".repeat(31) }).success).toBe(false);
    expect(siteTextSchema.safeParse({ key: "no.such", value: "x" }).success).toBe(false);
    expect(siteTextSchema.safeParse({ key: "btn.bookNow", value: "" }).success).toBe(true);
  });
});

describe("site texts API", () => {
  it("an editor reads; only the owner's change is stored; reset deletes it; a viewer cannot change", async () => {
    const route = await import("@/app/api/admin/site-texts/route");
    await as("SUPER_ADMIN");
    const list = await (await route.GET(req("GET"))).json();
    expect(list.texts.length).toBe(Object.keys(TEXT_DEFAULTS).length);
    expect((await route.PUT(req("PUT", { key: "btn.bookNow", value: "Abhi book karein" }))).status).toBe(200);
    expect((await db.siteText.findUnique({ where: { key: "btn.bookNow" } })).value).toBe("Abhi book karein");
    const { getSiteTexts } = await import("@/lib/texts/server");
    expect((await getSiteTexts())["btn.bookNow"]).toBe("Abhi book karein");
    expect((await route.PUT(req("PUT", { key: "btn.bookNow", value: "" }))).status).toBe(200);
    expect(await db.siteText.findUnique({ where: { key: "btn.bookNow" } })).toBeNull();
    expect((await route.PUT(req("PUT", { key: "card.from", value: "Price" }))).status).toBe(400);
    await as("VIEWER");
    expect((await route.PUT(req("PUT", { key: "btn.bookNow", value: "x" }))).status).toBe(403);
  });
});
