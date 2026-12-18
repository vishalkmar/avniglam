import "server-only";

import {
  emailChangeConfirmEmail,
  enquiryAckEmail,
  enquiryAdminEmail,
  inviteEmail,
  newsletterConfirmEmail,
  otpEmail,
  passwordResetEmail,
  securityAlertEmail,
} from "@/lib/email/templates";
import { siteUrl } from "@/lib/env";

/**
 * Every email the site sends, rendered with made-up sample data for the admin preview (Phase 16
 * todo 04). Sample codes and links are fake and do nothing.
 */
const sampleEnquiry = {
  type: "BOOKING",
  name: "Priya Sharma",
  email: "priya@example.com",
  phone: "+91 98100 12345",
  area: "Sector 21",
  address: "Flat 402, Example Apartments, Sector 21",
  preferredDate: "2027-01-12",
  preferredTime: "Morning (8 am – 11 am)",
  people: 2,
  source: "/service/gold-facial",
  message: "My sister will also take a facial. Please bring rica wax.",
};
const sampleItems = [{ name: "Gold Facial" }, { name: "Full Arms Waxing" }];

export const EMAIL_SAMPLES = {
  "otp-login": { label: "Sign-in code", render: () => otpEmail({ code: "482913", purpose: "LOGIN" }) },
  "otp-mfa": {
    label: "Approve a two-step change",
    render: () =>
      otpEmail({
        code: "120457",
        purpose: "MFA_TOGGLE",
        context: { Account: "editor@example.com", Change: "Turn off the authenticator" },
      }),
  },
  "password-reset": {
    label: "Password reset",
    render: () => passwordResetEmail({ token: "sample-token-not-valid" }),
  },
  "email-change": {
    label: "Confirm email change",
    render: () => emailChangeConfirmEmail({ token: "sample-token-not-valid" }),
  },
  invite: {
    label: "Invitation to the admin",
    render: () => inviteEmail({ token: "sample-token-not-valid", role: "EDITOR", invitedBy: "Avni Glam owner" }),
  },
  "security-alert": {
    label: "Security alert",
    render: () =>
      securityAlertEmail({
        title: "New sign-in",
        message: "Your account was used to sign in from a new device.",
        details: { Device: "Chrome on Windows", Time: "22 Nov 2026, 10:42 am" },
      }),
  },
  "enquiry-admin": {
    label: "New booking request (to the team)",
    render: () =>
      enquiryAdminEmail({
        enquiry: sampleEnquiry,
        items: sampleItems,
        adminUrl: `${siteUrl()}/admin/enquiries`,
      }),
  },
  "enquiry-ack": {
    label: "Booking received (to the customer)",
    render: () => enquiryAckEmail({ enquiry: sampleEnquiry, items: sampleItems, phone: "+91 98765 43210" }),
  },
  "newsletter-confirm": {
    label: "Newsletter confirmation",
    render: () => newsletterConfirmEmail({ confirmUrl: `${siteUrl()}/newsletter/confirmed?status=ok` }),
  },
};
export const EMAIL_KEYS = Object.keys(EMAIL_SAMPLES);
