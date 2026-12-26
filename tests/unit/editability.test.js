import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { scan } from "../editability.mjs";

/**
 * Every visible sentence on the public site must be editable in the admin. Strings that are still fixed
 * in code are listed in tests/editability-baseline.json; that list may only shrink. A new fixed string
 * fails here: take it from content, site texts or settings instead.
 */
describe("editability", () => {
  const baseline = new Set(JSON.parse(readFileSync("tests/editability-baseline.json", "utf8")));
  const now = scan();

  it("no new sentence is fixed in a public component", () => {
    expect(now.filter((s) => !baseline.has(s))).toEqual([]);
  });

  it("the baseline lists nothing that is already gone (run: node tests/editability.mjs --write)", () => {
    const present = new Set(now);
    expect([...baseline].filter((s) => !present.has(s))).toEqual([]);
  });
});
