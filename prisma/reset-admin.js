/**
 * Owner sign-in reset: npm run admin:reset
 * Sets the owner's username and password from SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD and switches both
 * second steps off. For a forgotten password or a lost phone or inbox. Needs access to the env file and
 * the database, so it cannot be used from the website. Every open session is signed out.
 * For the live database: npm run admin:reset -- --live (reads .env.live and .env.live-admin).
 */
import { hash } from "@node-rs/argon2";
import { PrismaClient } from "@prisma/client";

import { ARGON2_OPTIONS, PASSWORD_MIN_LENGTH } from "../src/lib/auth/argon-params.js";

if (process.argv.includes("--live")) {
  for (const key of ["DATABASE_URL", "SEED_ADMIN_EMAIL", "SEED_ADMIN_PASSWORD"]) delete process.env[key];
  process.loadEnvFile(".env.live");
  process.loadEnvFile(".env.live-admin");
} else {
  process.loadEnvFile(".env.local");
}
const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.SEED_ADMIN_PASSWORD ?? "";
if (!email || password.length < PASSWORD_MIN_LENGTH) {
  console.error(`Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (at least ${PASSWORD_MIN_LENGTH} characters) first.`);
  process.exit(1);
}

const db = new PrismaClient();
const security = (await db.siteSetting.findUnique({ where: { key: "security" } }))?.value ?? {};
const owner =
  (await db.adminUser.findUnique({ where: { email } })) ??
  (security.defaultAdminEmail ? await db.adminUser.findUnique({ where: { email: security.defaultAdminEmail } }) : null);
const data = {
  email,
  passwordHash: await hash(password, ARGON2_OPTIONS),
  role: "SUPER_ADMIN",
  status: "ACTIVE",
  mustChangePassword: false,
  mfaSetupAt: new Date(),
  emailOtpEnabled: false,
  otpEmail: null,
  totpEnabled: false,
  totpSecretEnc: null,
  totpPendingEnc: null,
  totpLastStep: null,
  failedLogins: 0,
  lockedUntil: null,
  passwordChangedAt: new Date(),
};
const value = { ...security, defaultAdminEmail: email };
const user = owner
  ? await db.adminUser.update({ where: { id: owner.id }, data: { ...data, tokenVersion: { increment: 1 } } })
  : await db.adminUser.create({ data: { ...data, name: "Site owner" } });
await db.$transaction([
  db.session.updateMany({ where: { userId: user.id, revokedAt: null }, data: { revokedAt: new Date() } }),
  db.recoveryCode.deleteMany({ where: { userId: user.id } }),
  db.siteSetting.upsert({ where: { key: "security" }, update: { value }, create: { key: "security", value } }),
  db.auditLog.create({ data: { actorId: user.id, action: "admin.owner_reset", entity: "AdminUser", entityId: user.id } }),
]);
console.log(`Owner sign-in ${owner ? "updated" : "created"}. Username and password come from the env file; second step is off.`);
await db.$disconnect();
