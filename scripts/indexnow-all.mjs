/**
 * One-off: submit every URL in the live sitemap to IndexNow (run once after the site moves to its real domain).
 *   node scripts/indexnow-all.mjs https://www.avniglam.in
 * The key must already be live at <site>/<key>.txt (public/).
 */
import { readFileSync } from "node:fs";

const site = (process.argv[2] ?? "https://www.avniglam.in").replace(/\/+$/, "");
const key = /INDEXNOW_KEY = "([0-9a-f]{32})"/.exec(readFileSync(new URL("../src/lib/seo/indexnow.js", import.meta.url), "utf8"))[1];
const host = new URL(site).host;
const keyRes = await fetch(`${site}/${key}.txt`);
if (!keyRes.ok || (await keyRes.text()).trim() !== key) throw new Error(`The key file is not live at ${site}/${key}.txt`);
const xml = await (await fetch(`${site}/sitemap.xml`)).text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => new URL(u).host === host);
if (!urls.length) throw new Error("No URLs on this host in the sitemap. Is NEXT_PUBLIC_SITE_URL set to the real domain?");
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key, keyLocation: `${site}/${key}.txt`, urlList: urls.slice(0, 10000) }),
});
console.log(`IndexNow: submitted ${urls.length} URL(s) -> ${res.status}`);
