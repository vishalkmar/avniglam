#!/usr/bin/env node
/**
 * `npm run dev` / `npm run fast`: one command for local work.
 * When DATABASE_URL points at this computer, the local database is started first (and created and filled
 * on the first run), so the site never opens with empty menus and services. A database that is already
 * running is reused. With a remote DATABASE_URL (Neon) nothing is started, migrated or seeded.
 *
 *   node scripts/dev.mjs         development server (pages compile on first visit)
 *   node scripts/dev.mjs --fast  production build + server: the real speed of the live site
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { connect } from "node:net";
import { resolve } from "node:path";

const envFile = resolve(process.cwd(), ".env.local");
if (existsSync(envFile)) process.loadEnvFile(envFile);
const fast = process.argv.includes("--fast");
const node = process.execPath;
const nextBin = createRequire(import.meta.url).resolve("next/dist/bin/next");

const isOpen = (port, host) =>
  new Promise((done) => {
    const s = connect({ port, host, timeout: 800 });
    s.once("connect", () => (s.destroy(), done(true)));
    for (const e of ["error", "timeout"]) s.once(e, () => (s.destroy(), done(false)));
  });
const run = (args) => {
  const r = spawnSync(node, args, { stdio: "inherit", env: process.env });
  if (r.status) process.exit(r.status);
};

let database = null;
const url = process.env.DATABASE_URL ? new URL(process.env.DATABASE_URL) : null;
if (url && ["127.0.0.1", "localhost"].includes(url.hostname)) {
  const port = Number(url.port || 5432);
  if (await isOpen(port, url.hostname)) console.log("Local database is already running.");
  else {
    const firstRun = !existsSync(".pglite");
    console.log("Starting the local database...");
    database = spawn(node, ["scripts/local-db.mjs", `--port=${port}`], { stdio: ["ignore", "ignore", "inherit"] });
    let ready = false;
    for (let i = 0; i < 60 && !ready && database.exitCode === null; i++) {
      await new Promise((r) => setTimeout(r, 500));
      ready = await isOpen(port, url.hostname);
    }
    if (!ready) {
      console.error("The local database did not start. Run `npm run db:local` to see why.");
      process.exit(1);
    }
    run(["scripts/prisma.mjs", "migrate", "deploy"]);
    if (firstRun) run(["prisma/seed.js"]);
  }
}
const stopDatabase = () => database?.kill();
process.on("exit", stopDatabase);

process.env.BUILD_WORKERS ??= "2";
if (fast) run([nextBin, "build"]);
const site = spawn(node, [nextBin, ...(fast ? ["start"] : ["dev", "--turbopack"])], { stdio: "inherit", env: process.env });
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => site.kill(sig));
site.on("exit", (code) => process.exit(code ?? 0));
