import { audit } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth/guard";
import { OtpError, otpErrorMessage, verifyOtp } from "@/lib/auth/otp";
import { regenerateRecoveryCodes } from "@/lib/auth/recovery";
import { db } from "@/lib/db";
import { assertSameOrigin, errorResponse, HttpError, json, readJson, route } from "@/lib/http";
import { rateLimit } from "@/lib/security/rateLimit";
import { mfaToggleConfirmSchema } from "@/lib/validation/auth";

/**
 * POST /api/auth/mfa/email/confirm { requestId, code }
 * Step 2: the code proves the inbox works, so it is saved and email codes go on. The address comes from
 * the stored request, never from this body. Returns recovery codes (shown once) if the account has none.
 */
export const POST = route(async (req) => {
  assertSameOrigin(req);
  const me = await requireAdmin();
  const limited = await rateLimit("otpVerifyUser", me.id);
  if (!limited.success) return errorResponse(429, undefined, { retryAfter: limited.retryAfter });
  const { requestId, code } = await readJson(req, mfaToggleConfirmSchema);
  const pending = await db.otpCode.findFirst({
    where: { id: requestId, userId: me.id, purpose: "MFA_TOGGLE", consumedAt: null },
    select: { meta: true },
  });
  const inbox = pending?.meta?.otpInbox;
  if (!inbox) throw new HttpError(400, "This request has expired. Start again.");
  try {
    await verifyOtp(me.id, "MFA_TOGGLE", code, { otpId: requestId });
  } catch (err) {
    if (err instanceof OtpError) return errorResponse(400, otpErrorMessage(err));
    throw err;
  }
  let recoveryCodes = null;
  await db.$transaction(async (tx) => {
    await tx.adminUser.update({ where: { id: me.id }, data: { otpEmail: inbox, emailOtpEnabled: true } });
    if ((await tx.recoveryCode.count({ where: { userId: me.id, usedAt: null } })) === 0)
      recoveryCodes = await regenerateRecoveryCodes(me.id, tx);
  });
  await audit({ actorId: me.id, action: "mfa.email.enabled", entity: "AdminUser", entityId: me.id });
  return json({ ok: true, change: "Email codes turned on", recoveryCodes });
});
