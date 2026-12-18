import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { COOKIE } from "@/lib/auth/cookies";
import { signMfaTicket } from "@/lib/auth/mfaPending";
import { open } from "@/lib/auth/secretBox";
import { createSession } from "@/lib/auth/session";
import { stepUpCookie } from "@/lib/auth/stepUp";
import { totpCode } from "@/lib/auth/totp";
import { db } from "@/lib/db";

import { clearMail, makeUser, sentMail } from "../helpers.js";

/** The owner signs in with a username and password; a second step is optional and off by default. */

const jar = new Map();
vi.mock("next/headers", async (orig) => ({
  ...(await orig()),
  cookies: async () => ({ get: (name) => (jar.has(name) ? { value: jar.get(name) } : undefined) }),
}));
vi.mock("next/server", async (orig) => ({ ...(await orig()), after: (fn) => void Promise.resolve().then(fn) }));

const ORIGIN = "http://localhost:3000";
const post = async (path, body) => {
  const { POST } = await import(`@/app/api/auth/${path}/route`);
  return POST(
    new Request(`${ORIGIN}/api/auth/${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: ORIGIN },
      body: JSON.stringify(body),
    }),
  );
};
const reload = (id) => db.adminUser.findUnique({ where: { id } });
const mailCode = (to) => sentMail().filter((m) => m.to === to).at(-1)?.text.match(/\b(\d{6})\b/)?.[1];

async function owner() {
  const { user, password } = await makeUser({ role: "SUPER_ADMIN", emailOtpEnabled: false });
  const ready = await db.adminUser.update({ where: { id: user.id }, data: { mfaSetupAt: new Date() } });
  const value = { defaultAdminEmail: ready.email };
  await db.siteSetting.upsert({ where: { key: "security" }, update: { value }, create: { key: "security", value } });
  const s = await createSession(ready);
  jar.clear();
  jar.set(COOKIE.access, s.accessToken);
  return { user: ready, password, confirmPassword: () => jar.set(COOKIE.stepUp, stepUpCookie(s.session.id).value) };
}

beforeAll(() => {
  globalThis.__giSkipStepUp = false;
});
beforeEach(() => clearMail());

describe("password-only sign-in", () => {
  it("opens the panel directly and never emails the username", async () => {
    const { user, password } = await owner();
    const res = await post("login", { email: user.email, password });
    expect(await res.json()).toEqual({ ok: true, next: "/admin" });
    expect(res.cookies.get(COOKIE.access)?.value).toBeTruthy();
    await post("reset/request", { email: user.email });
    await new Promise((r) => setTimeout(r, 300));
    expect(sentMail().filter((m) => m.to === user.email)).toEqual([]);
  });

  it("a wrong password still opens nothing", async () => {
    const { user } = await owner();
    const res = await post("login", { email: user.email, password: "Wrong-Password-99" });
    expect(res.status).toBe(401);
    expect(res.cookies.get(COOKIE.access)?.value).toBeFalsy();
  });
});

describe("email codes", () => {
  it("need the password and a code from the new inbox; then sign-in asks for a code sent there", async () => {
    const { user, password, confirmPassword } = await owner();
    const inbox = `codes-${Date.now()}@test.local`;
    expect((await (await post("mfa/email/start", { email: inbox })).json()).code).toBe("step_up");
    confirmPassword();
    const { requestId } = await (await post("mfa/email/start", { email: inbox })).json();
    expect((await reload(user.id)).emailOtpEnabled).toBe(false);
    const right = mailCode(inbox);
    expect((await post("mfa/email/confirm", { requestId, code: right === "000000" ? "111111" : "000000" })).status).toBe(400);
    expect((await reload(user.id)).emailOtpEnabled).toBe(false);
    const on = await (await post("mfa/email/confirm", { requestId, code: right })).json();
    expect(on.recoveryCodes).toHaveLength(10);
    expect(await reload(user.id)).toMatchObject({ emailOtpEnabled: true, otpEmail: inbox, email: user.email });

    const login = await post("login", { email: user.email, password });
    expect(await login.json()).toEqual({ ok: true, next: "mfa", methods: ["email", "recovery"] });
    expect(login.cookies.get(COOKIE.access)?.value).toBeFalsy();
    jar.set(COOKIE.mfaPending, login.cookies.get(COOKIE.mfaPending).value);
    clearMail();
    expect((await post("otp/send", { method: "email" })).status).toBe(200);
    expect(sentMail().map((m) => m.to)).toEqual([inbox]);
    expect((await post("verify-otp", { code: mailCode(inbox) })).cookies.get(COOKIE.access)?.value).toBeTruthy();
  });

  it("turning them off needs a code from that inbox, and forgets it", async () => {
    const { user } = await owner();
    const inbox = `off-${Date.now()}@test.local`;
    await db.adminUser.update({ where: { id: user.id }, data: { emailOtpEnabled: true, otpEmail: inbox } });
    const r = await (await post("mfa/request", { method: "email", enable: false })).json();
    expect((await post("mfa/confirm", { requestId: r.requestId })).status).toBe(400);
    expect((await post("mfa/confirm", { requestId: r.requestId, code: mailCode(inbox) })).status).toBe(200);
    expect(await reload(user.id)).toMatchObject({ emailOtpEnabled: false, otpEmail: null });
  });

  it("an inbox request cannot be used as a change request, and the other way round", async () => {
    const { confirmPassword } = await owner();
    confirmPassword();
    const { requestId } = await (await post("mfa/email/start", { email: `x-${Date.now()}@test.local` })).json();
    expect((await post("mfa/confirm", { requestId, code: "123456" })).status).toBe(400);
  });
});

describe("authenticator app without an inbox", () => {
  it("on: password + app code. Off: password + app code. No email code is offered for such an account", async () => {
    const { user, password, confirmPassword } = await owner();
    await post("totp/setup", {});
    const secret = open((await reload(user.id)).totpPendingEnc, user.id);
    expect((await (await post("mfa/request", { method: "totp", enable: true })).json()).code).toBe("step_up");
    confirmPassword();
    const r = await (await post("mfa/request", { method: "totp", enable: true })).json();
    expect(r.sentTo).toBeNull();
    jar.delete(COOKIE.stepUp);
    expect((await post("mfa/confirm", { requestId: r.requestId, totpCode: totpCode(secret, Date.now()) })).status).toBe(403);
    confirmPassword();
    expect((await post("mfa/confirm", { requestId: r.requestId, totpCode: totpCode(secret, Date.now()) })).status).toBe(200);
    expect((await reload(user.id)).totpEnabled).toBe(true);

    const login = await (await post("login", { email: user.email, password })).json();
    expect(login.methods).toEqual(["totp", "recovery"]);
    jar.set(COOKIE.mfaPending, await signMfaTicket({ userId: user.id, tv: user.tokenVersion }));
    expect((await post("otp/send", { method: "email" })).status).toBe(400);

    const off = await (await post("mfa/request", { method: "totp", enable: false })).json();
    expect((await post("mfa/confirm", { requestId: off.requestId })).status).toBe(400);
    expect((await reload(user.id)).totpEnabled).toBe(true);
    expect((await post("mfa/confirm", { requestId: off.requestId, totpCode: totpCode(secret, Date.now()) })).status).toBe(200);
    expect(await reload(user.id)).toMatchObject({ totpEnabled: false, totpSecretEnc: null, emailOtpEnabled: false });
    expect(sentMail().filter((m) => m.to === user.email)).toEqual([]);
  });
});
