import { audit } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth/guard";
import { maskEmail } from "@/lib/auth/mfa";
import { issueOtp, OtpError, otpErrorMessage } from "@/lib/auth/otp";
import { requireStepUp } from "@/lib/auth/stepUp";
import { sendEmail } from "@/lib/brevo";
import { otpEmail } from "@/lib/email/templates";
import { assertSameOrigin, errorResponse, HttpError, json, readJson, route } from "@/lib/http";
import { rateLimit } from "@/lib/security/rateLimit";
import { otpInboxStartSchema } from "@/lib/validation/auth";

/**
 * POST /api/auth/mfa/email/start { email }
 * Switches email codes ON for your own account, step 1: needs the password (step-up) and sends a code to
 * the address that will receive sign-in codes. Nothing changes until that code is entered, so a wrong
 * address or a broken mail service can never lock the admin out.
 */
export const POST = route(async (req) => {
  assertSameOrigin(req);
  const me = await requireAdmin();
  const limited = await rateLimit("sensitiveUser", me.id);
  if (!limited.success) return errorResponse(429, undefined, { retryAfter: limited.retryAfter });
  const { email } = await readJson(req, otpInboxStartSchema);
  await requireStepUp(me);
  if (me.emailOtpEnabled) throw new HttpError(400, "Email codes are already on. Turn them off first to use another address.");

  try {
    const { code, otp } = await issueOtp(me.id, "MFA_TOGGLE", { otpInbox: email });
    const sent = await sendEmail({
      to: email,
      ...otpEmail({ code, purpose: "MFA_TOGGLE", context: { Change: "Turn ON Email code", Account: me.email } }),
      tags: ["otp-inbox"],
    });
    if (!sent) throw new HttpError(503, "The code could not be emailed. Check that the email service (Brevo) is connected, then try again.");
    await audit({ actorId: me.id, action: "mfa.email.inbox_requested", entity: "AdminUser", entityId: me.id });
    return json({ ok: true, requestId: otp.id, sentTo: maskEmail(email) });
  } catch (err) {
    if (err instanceof OtpError) return errorResponse(429, otpErrorMessage(err), { retryAfter: err.retryAfter });
    throw err;
  }
});
