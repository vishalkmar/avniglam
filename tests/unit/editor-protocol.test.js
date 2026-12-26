import { describe, expect, it } from "vitest";

import { CHANNEL, makeNonce, message, nonceFromHash, readMessage, setPath } from "@/lib/editor/protocol";

/** Phase 14: the visual editor and its iframe accept only their own, well-formed messages. */

const origin = "https://avniglam.example";
const nonce = makeNonce();
const frame = { name: "iframe window" };
const ev = (data, over = {}) => ({ origin, source: frame, data, ...over });
const page = { origin, nonce, source: frame, from: "page" };

describe("visual editor messages", () => {
  it("a nonce is 32 hex characters and differs every time; the iframe reads it from #edit=", () => {
    expect(nonce).toMatch(/^[0-9a-f]{32}$/);
    expect(makeNonce()).not.toBe(nonce);
    expect(nonceFromHash(`#edit=${nonce}`)).toBe(nonce);
    expect(nonceFromHash(`#x=1&edit=${nonce}`)).toBe(nonce);
    expect(nonceFromHash("#edit=abc")).toBeNull();
    expect(nonceFromHash("")).toBeNull();
  });

  it("accepts a well-formed message from the right window, origin and session", () => {
    expect(readMessage(ev(message("select", { sec: 2, field: "title" }, nonce)), page)).toEqual({ type: "select", payload: { sec: 2, field: "title" } });
    expect(readMessage(ev(message("chrome", { part: "header" }, nonce)), page)?.type).toBe("chrome");
    expect(readMessage(ev(message("item", { kind: "service", slug: "gold-facial" }, nonce)), page)?.type).toBe("item");
    expect(readMessage(ev(message("patch", { sec: 0, field: "title", text: "Hi" }, nonce)), { ...page, from: "editor" })?.type).toBe("patch");
  });

  it("refuses other origins, other windows, other sessions and foreign channels", () => {
    const m = message("select", { sec: 1, field: null }, nonce);
    expect(readMessage(ev(m, { origin: "https://evil.example" }), page)).toBeNull();
    expect(readMessage(ev(m, { source: {} }), page)).toBeNull();
    expect(readMessage(ev({ ...m, nonce: makeNonce() }), page)).toBeNull();
    expect(readMessage(ev({ ...m, channel: "other" }), page)).toBeNull();
    expect(readMessage(ev(m), { ...page, nonce: "short" })).toBeNull();
    expect(CHANNEL).toBe("avni-editor");
  });

  it("refuses unknown types, wrong direction and bad payloads", () => {
    expect(readMessage(ev(message("eval", { code: "alert(1)" }, nonce)), page)).toBeNull();
    expect(readMessage(ev(message("patch", { sec: 0, field: "title", text: "x" }, nonce)), page)).toBeNull(); // page cannot patch the editor
    expect(readMessage(ev(message("select", { sec: -1, field: null }, nonce)), page)).toBeNull();
    expect(readMessage(ev(message("select", { sec: 1, field: "a b<script>" }, nonce)), page)).toBeNull();
    expect(readMessage(ev(message("item", { kind: "service", slug: "../admin" }, nonce)), page)).toBeNull();
    expect(readMessage(ev(message("patch", { sec: 0, field: "title", text: "x".repeat(2001) }, nonce)), { ...page, from: "editor" })).toBeNull();
    expect(readMessage(ev(null), page)).toBeNull();
    expect(readMessage(ev({ channel: CHANNEL, nonce, type: "select", payload: null }), page)).toBeNull();
  });
});

describe("phase 15: typing on the page and the block toolbar", () => {
  it("edit and action messages are checked like the others", () => {
    expect(readMessage(ev(message("edit", { sec: 3, field: "title", text: "New title" }, nonce)), page)?.type).toBe("edit");
    expect(readMessage(ev(message("edit", { sec: 3, field: "title", text: "x".repeat(2001) }, nonce)), page)).toBeNull();
    expect(readMessage(ev(message("action", { sec: 1, action: "duplicate" }, nonce)), page)?.type).toBe("action");
    expect(readMessage(ev(message("action", { sec: 1, action: "wipe" }, nonce)), page)).toBeNull();
  });
  it("setPath replaces one value without touching the rest", () => {
    const data = { title: "A", slides: [{ title: "x", text: "y" }, { title: "z" }] };
    expect(setPath(data, "title", "B")).toEqual({ ...data, title: "B" });
    const out = setPath(data, "slides.1.title", "Q");
    expect(out.slides[1]).toEqual({ title: "Q" });
    expect(out.slides[0]).toBe(data.slides[0]);
    expect(data.slides[1].title).toBe("z");
    expect(Array.isArray(out.slides)).toBe(true);
  });
});
