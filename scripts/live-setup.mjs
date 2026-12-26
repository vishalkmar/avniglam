#!/usr/bin/env node
/**
 * Prepares the live website's database and settings: npm run live:setup
 *
 *   1st run  creates .env.live (fresh secrets, nothing shared with this computer's .env.local)
 *   then     the owner pastes the Neon connection string and admin email into it
 *   2nd run  creates the tables, fills in categories, services and pages, and adds the admin account
 *
 * Safe to run again: existing rows are never overwritten. Both files are git-ignored (.env*).
 * .env.live is pasted into Vercel; .env.live-admin (first admin sign-in) stays on this computer.
 */
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { parseEnv } from "node:util";

const FILE = ".env.live";
const ADMIN = ".env.live-admin";
const b64 = (n) => randomBytes(n).toString("base64url");

if (!existsSync(FILE)) {
  writeFileSync(
    FILE,
    `# 1) Paste the Neon "pooled" connection string between the quotes (it has -pooler in the host name)
DATABASE_URL=""

NEXT_PUBLIC_SITE_URL="https://avniglam.vercel.app"

# Made for the live site only. Do not change them later: admins would be signed out.
JWT_ACCESS_SECRET="${b64(64)}"
JWT_ISSUER="avni"
JWT_AUDIENCE="avni-admin"
REFRESH_PEPPER="${b64(64)}"
OTP_PEPPER="${b64(64)}"
MFA_PENDING_SECRET="${b64(64)}"
IP_HASH_SALT="${b64(32)}"
TOTP_ENC_KEY="${randomBytes(32).toString("base64")}"
CRON_SECRET="${b64(32)}"

`,
    { mode: 0o600 },
  );
  writeFileSync(
    ADMIN,
    `# First admin sign-in for the live site. Do NOT add this file to Vercel.
# 2) Your username (nothing is emailed to it)
SEED_ADMIN_EMAIL=""
SEED_ADMIN_PASSWORD="Av-${b64(12)}"
`,
    { mode: 0o600 },
  );
  console.log(`Created ${FILE} and ${ADMIN}.`);
  console.log(`Next: paste the Neon connection string into ${FILE} and your email into ${ADMIN}, save both, and run this again.`);
  process.exit(0);
}

const stop = (message) => {
  console.error(message);
  process.exit(1);
};
const live = parseEnv(readFileSync(FILE, "utf8"));
const admin = existsSync(ADMIN) ? parseEnv(readFileSync(ADMIN, "utf8")) : {};
if (!live.DATABASE_URL) stop(`${FILE}: DATABASE_URL is still empty. Paste the Neon connection string and save the file.`);
let url;
try {
  url = new URL(live.DATABASE_URL);
} catch {
  stop(`${FILE}: DATABASE_URL is not a complete connection string. It starts with postgresql://`);
}
if (!/^postgres(ql)?:$/.test(url.protocol)) stop(`${FILE}: DATABASE_URL must start with postgresql://`);
if (["localhost", "127.0.0.1"].includes(url.hostname)) stop(`${FILE}: that is this computer's database. Use the Neon one.`);
if (!admin.SEED_ADMIN_EMAIL) stop(`${ADMIN}: SEED_ADMIN_EMAIL is still empty. Write your email and save the file.`);

// Migrations need the direct (non-pooled) address; on Neon it is the same host without "-pooler".
url.hostname = url.hostname.replace("-pooler.", ".");
// migrate deploy never uses the shadow database, but Prisma refuses one that equals the main database.
const shadow = new URL(url.href);
shadow.pathname = "/unused_shadow";
const env = { ...process.env, ...live, ...admin, DIRECT_URL: url.href, SHADOW_DATABASE_URL: shadow.href };
const run = (title, args) => {
  console.log(`\n${title}`);
  const r = spawnSync(process.execPath, args, { stdio: "inherit", env });
  if (r.status) stop(`\nStopped: "${title}" did not finish. Nothing else was changed.`);
};
const prisma = createRequire(import.meta.url).resolve("prisma/build/index.js");
run("Creating tables...", [prisma, "migrate", "deploy"]);
run("Adding categories, services and pages...", ["prisma/seed.js"]);

console.log(`\nThe live database is ready. Last steps:
  1. Vercel > your project > Settings > Environment Variables: paste the whole text of ${FILE}, then Save.
  2. Vercel > Deployments > latest > ... > Redeploy, with "Use existing Build Cache" switched OFF.`);
