import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * Finds sentences written straight into public components (docs/cms/02-Architecture.md §7).
 * Each one is something the owner cannot change from the admin yet. Used by
 * tests/unit/editability.test.js and by `node tests/editability.mjs --write` to refresh the baseline.
 */
export const PUBLIC_DIRS = ["src/app/(site)", "src/components/site", "src/components/avni", "src/components/sections", "src/components/enquiry"];

const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : /\.(jsx|js)$/.test(f) ? [p] : [];
  });

export function scan(root = process.cwd()) {
  const found = new Set();
  for (const file of PUBLIC_DIRS.flatMap((d) => walk(join(root, d)))) {
    const src = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    const rel = file.slice(root.length + 1).replace(/\\/g, "/");
    const add = (s) => {
      const t = s.replace(/\s+/g, " ").trim();
      if (/[A-Za-z]{3,}/.test(t) && /^[A-Z]/.test(t) && !/^[A-Z][a-zA-Z]+$/.test(t.split(" ")[0] === t ? t : "")) found.add(`${rel} :: ${t}`);
    };
    for (const m of src.matchAll(/>\s*([^<>{}\n][^<>{}]*?)\s*</g)) add(m[1]);
    for (const m of src.matchAll(/\b(?:title|eyebrow|intro|label|placeholder|hint|description|aria-label|alt)=["`]([^"`{}]+)["`]/g)) add(m[1]);
  }
  return [...found].sort();
}

if (process.argv.includes("--write")) {
  const { writeFileSync } = await import("node:fs");
  const list = scan();
  writeFileSync("tests/editability-baseline.json", `${JSON.stringify(list, null, 1)}\n`);
  console.log(`${list.length} fixed strings written to tests/editability-baseline.json`);
}
