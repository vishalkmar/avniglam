import "server-only";

import { siteUrl } from "@/lib/env";

/**
 * Plain, table-based transactional email layouts (work in Gmail/Outlook, no images, no tracking pixels).
 * Every dynamic value goes through esc(). Codes are shown in the email body only — never in a URL.
 */

export function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const PRIMARY = "#7A3E4A";
const ACCENT = "#B7826A";
const INK = "#2A2326";
const MUTED = "#675A5D";

const AUDIENCE = {
  admin: {
    label: "Admin panel",
    footer: "This is an automatic email from the website; replies are not read.",
  },
  customer: {
    label: "Beauty services at home",
    footer: "You are receiving this because of a request made on our website.",
  },
};

function layout({ preheader, heading, body, footerNote, audience = "admin" }) {
  const a = AUDIENCE[audience] ?? AUDIENCE.admin;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(heading)}</title></head>
<body style="margin:0;padding:0;background:#F8ECE8;font-family:Arial,Helvetica,sans-serif;color:${INK}">
<span style="display:none;max-height:0;overflow:hidden">${esc(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F8ECE8;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #EADBD5;border-radius:10px">
<tr><td style="padding:24px 32px;border-bottom:1px solid #EADBD5">
<span style="font-family:Georgia,serif;font-size:20px;color:${PRIMARY}">Avni Glam</span>
<span style="display:block;margin-top:4px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${MUTED}">${esc(a.label)}</span>
</td></tr>
<tr><td style="padding:32px">
<h1 style="margin:0 0 16px;font-family:Georgia,serif;font-weight:normal;font-size:24px;line-height:1.25;color:${PRIMARY}">${esc(heading)}</h1>
${body}
</td></tr>
<tr><td style="padding:20px 32px;border-top:1px solid #EADBD5;font-size:12px;line-height:1.6;color:${MUTED}">
${footerNote ? `${esc(footerNote)}<br>` : ""}Avni Glam. ${esc(a.footer)}
</td></tr></table></td></tr></table></body></html>`;
}

const p = (text) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.6">${esc(text)}</p>`;
const codeBlock = (code) =>
  `<p style="margin:8px 0 20px"><span style="display:inline-block;padding:12px 20px;border:1px solid #EADBD5;border-left:3px solid ${ACCENT};border-radius:6px;font-family:'Courier New',monospace;font-size:28px;letter-spacing:8px;color:${PRIMARY}">${esc(code)}</span></p>`;
const button = (href, label) =>
  `<p style="margin:8px 0 20px"><a href="${esc(href)}" style="display:inline-block;padding:12px 22px;background:${PRIMARY};color:#ffffff;text-decoration:none;border-radius:6px;font-weight:bold;font-size:15px">${esc(label)}</a></p>`;
const meta = (rows) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 18px;font-size:14px">${rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:3px 16px 3px 0;color:${MUTED}">${esc(k)}</td><td style="padding:3px 0">${esc(v)}</td></tr>`,
    )
    .join("")}</table>`;

const PURPOSE_TEXT = {
  LOGIN: {
    subject: "Your Avni Glam sign-in code",
    heading: "Your sign-in code",
    line: "Use this code to finish signing in to the admin panel.",
  },
  MFA_TOGGLE: {
    subject: "Approve a two-step verification change",
    heading: "Approve a security change",
    line: "Someone asked to change two-step verification on an admin account. Enter this code only if you started this change.",
  },
  EMAIL_CHANGE: {
    subject: "Confirm your email change",
    heading: "Confirm your email change",
    line: "Use this code to confirm that you want to change the email address on your admin account.",
  },
  STEP_UP: {
    subject: "Confirm it is you",
    heading: "Confirm it is you",
    line: "Use this code to confirm a sensitive change in the admin panel.",
  },
};

/** OTP email. `context` describes what is being approved (shown for MFA toggles). */
export function otpEmail({ code, purpose, context }) {
  const t = PURPOSE_TEXT[purpose] ?? PURPOSE_TEXT.LOGIN;
  const body =
    p(t.line) +
    (context ? meta(Object.entries(context)) : "") +
    codeBlock(code) +
    p("The code works once and expires in 5 minutes. Avni Glam staff will never ask you for it.");
  return {
    subject: t.subject,
    html: layout({
      preheader: `${t.heading}. Expires in 5 minutes.`,
      heading: t.heading,
      body,
      footerNote: "If you did not ask for this code, change your password.",
    }),
    text: `${t.heading}\n\n${t.line}\n\nCode: ${code}\n\nThe code works once and expires in 5 minutes.`,
  };
}

export function passwordResetEmail({ token }) {
  const href = `${siteUrl()}/admin/reset?token=${encodeURIComponent(token)}`;
  const body =
    p("We received a request to reset the password for this admin account.") +
    button(href, "Choose a new password") +
    p("The link works once and expires in 15 minutes. Resetting signs you out on every device.") +
    p("If you did not ask for this, you can ignore this email; your password stays the same.");
  return {
    subject: "Reset your Avni Glam admin password",
    html: layout({
      preheader: "Password reset link, valid for 15 minutes.",
      heading: "Reset your password",
      body,
    }),
    text: `Reset your password: ${href}\n\nThe link works once and expires in 15 minutes.`,
  };
}

export function emailChangeConfirmEmail({ token }) {
  const href = `${siteUrl()}/admin/confirm-email?token=${encodeURIComponent(token)}`;
  const body =
    p("This address was entered as the new email for an Avni Glam admin account.") +
    button(href, "Confirm new email") +
    p("The link works once and expires in 30 minutes. If this was not you, ignore this email.");
  return {
    subject: "Confirm your new admin email address",
    html: layout({
      preheader: "Confirm the new email address for your admin account.",
      heading: "Confirm your new email",
      body,
    }),
    text: `Confirm your new email: ${href}`,
  };
}

/** Security alert: new sign-in, MFA change, password change, token reuse, lockout... */
export function securityAlertEmail({ title, message, details = {} }) {
  const body =
    p(message) +
    meta(Object.entries(details)) +
    p(
      "If this was you, no action is needed. If not, reset your password now and sign out all devices from Admin > Security.",
    );
  return {
    subject: `Security alert: ${title}`,
    html: layout({ preheader: message, heading: title, body }),
    text: `${title}\n\n${message}\n\n${Object.entries(details)
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n")}`,
  };
}

const ROLE_TEXT = { SUPER_ADMIN: "Super admin", EDITOR: "Editor", VIEWER: "Viewer (read only)" };

/** Invitation to a new admin user. The link sets the first password (48 hours, single use). */
export function inviteEmail({ token, role, invitedBy }) {
  const href = `${siteUrl()}/admin/reset?token=${encodeURIComponent(token)}&invite=1`;
  const body =
    p(`${invitedBy} added you to the Avni Glam website admin panel.`) +
    meta([["Role", ROLE_TEXT[role] ?? role]]) +
    button(href, "Set your password") +
    p(
      "The link works once and expires in 48 hours. After setting a password you will add an authenticator app to your phone.",
    );
  return {
    subject: "You have been invited to the Avni Glam admin panel",
    html: layout({
      preheader: "Set your password to start using the admin panel.",
      heading: "Your admin account is ready",
      body,
    }),
    text: `${invitedBy} added you to the Avni Glam admin panel as ${ROLE_TEXT[role] ?? role}.\n\nSet your password: ${href}\n\nThe link works once and expires in 48 hours.`,
  };
}

/* ------------------------------------------------------------------ enquiries (Phase 14) */

const TYPE_TEXT = {
  BOOKING: "Booking request",
  CONTACT: "Message",
  CALLBACK: "Call-back request",
};

const fmtDate = (iso) => {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime())
    ? iso
    : new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(d);
};

/** To the Avni Glam team: everything needed to call the customer back, with a link to the admin. */
export function enquiryAdminEmail({ enquiry, items = [], adminUrl }) {
  const label = TYPE_TEXT[enquiry.type] ?? "Enquiry";
  const rows = [
    ["Name", enquiry.name],
    ["Mobile", enquiry.phone || "—"],
    ["Email", enquiry.email || "—"],
    ...(enquiry.type === "BOOKING"
      ? [
          ["Preferred date", fmtDate(enquiry.preferredDate) || "—"],
          ["Preferred time", enquiry.preferredTime || "—"],
          ["People", String(enquiry.people ?? 1)],
          ["Area", enquiry.area || "—"],
          ["Address", enquiry.address || "—"],
        ]
      : [["Area", enquiry.area || "—"]]),
    ["Sent from", enquiry.source || "—"],
  ];
  const services = items.map((i) => i.name);
  const body =
    meta(rows) +
    (services.length
      ? `<p style="margin:0 0 6px;font-size:13px;color:${MUTED}">Services</p>` + services.map((l) => p(l)).join("")
      : "") +
    (enquiry.message ? `<p style="margin:0 0 6px;font-size:13px;color:${MUTED}">Message</p>` + p(enquiry.message) : "") +
    button(adminUrl, "Open in the admin");
  return {
    subject: `${label} from ${enquiry.name}${services.length ? `: ${services.slice(0, 2).join(", ")}` : ""}`,
    html: layout({
      preheader: `${label}: ${services[0] ?? enquiry.message ?? ""}`.slice(0, 120),
      heading: `New ${label.toLowerCase()}`,
      body,
    }),
    text: [
      `New ${label.toLowerCase()}`,
      ...rows.map(([k, v]) => `${k}: ${v}`),
      ...(services.length ? ["", "Services:", ...services] : []),
      ...(enquiry.message ? ["", enquiry.message] : []),
      "",
      adminUrl,
    ].join("\n"),
  };
}

/** To the customer: what happens next. No tracking, no marketing. */
export function enquiryAckEmail({ enquiry, items = [], phone }) {
  const label = (TYPE_TEXT[enquiry.type] ?? "enquiry").toLowerCase();
  const next =
    enquiry.type === "BOOKING"
      ? "Our team will call you to confirm the time, the final price and the beautician's visit. Your booking is confirmed only after this call."
      : enquiry.type === "CALLBACK"
        ? "We will call you back shortly during our working hours."
        : "We will reply to your message soon.";
  const body =
    p(`Hello ${enquiry.name},`) +
    p(`Thank you for your ${label}. It has reached the Avni Glam team.`) +
    (items.length ? meta(items.map((i) => ["Service", i.name])) : "") +
    (enquiry.type === "BOOKING"
      ? meta([
          ["Preferred date", fmtDate(enquiry.preferredDate)],
          ["Preferred time", enquiry.preferredTime],
        ])
      : "") +
    p(next) +
    (phone ? p(`If you need to change anything, call or WhatsApp us on ${phone}.`) : "") +
    p("Team Avni Glam");
  return {
    subject: `We received your ${label} — Avni Glam`,
    html: layout({ preheader: next, heading: "We have your request", body, audience: "customer" }),
    text: [
      `Hello ${enquiry.name},`,
      "",
      `Thank you for your ${label}. It has reached the Avni Glam team.`,
      ...items.map((i) => `Service: ${i.name}`),
      next,
      phone ? `Call or WhatsApp: ${phone}` : "",
      "",
      "Team Avni Glam",
    ].join("\n"),
  };
}

/** Newsletter double opt-in (Phase 15). Nothing is added to the list until this link is opened. */
export function newsletterConfirmEmail({ confirmUrl }) {
  const body =
    p(
      "Please confirm that you want occasional emails from Avni Glam: seasonal offers, new packages and simple beauty tips.",
    ) +
    button(confirmUrl, "Yes, subscribe me") +
    p("If you did not ask for this, ignore this email and nothing will happen. The link works for 7 days.");
  return {
    subject: "Confirm your subscription — Avni Glam",
    html: layout({
      preheader: "One click to confirm your subscription.",
      heading: "Confirm your subscription",
      body,
      audience: "customer",
    }),
    text: `Confirm your subscription to Avni Glam updates:
${confirmUrl}

If you did not ask for this, ignore this email.`,
  };
}
