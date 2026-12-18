import "./zodConfig.js";

import { z } from "zod";

/**
 * Public forms: booking enquiry, contact message and call-back request. Pure module shared by the
 * forms (client) and the API (server). Every free-text field refuses markup; lengths are capped.
 * Anti-spam fields: `website` is a honeypot (must stay empty), `startedAt` is when the form was opened,
 * `turnstileToken` is the Cloudflare Turnstile answer (checked on the server).
 *
 * A booking is a request, not a confirmed appointment: Avni Glam calls back to confirm time and price.
 */

const text = (max, label = "This field") =>
  z
    .string()
    .trim()
    .max(max, `${label} is too long (max ${max} characters).`)
    .refine((v) => !/[<>]/.test(v), "Please remove < and > characters.");
const required = (max, msg) => text(max).refine((v) => v.length > 0, msg);

export const INDIAN_PHONE = /^(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/;
export const ANY_PHONE = /^\+?[0-9][0-9\s-]{6,18}$/;

const optionalEmail = z
  .string()
  .trim()
  .toLowerCase()
  .max(254)
  .refine((v) => v === "" || z.email().safeParse(v).success, "Enter a valid email address, or leave it empty.")
  .default("");
const phone = (requiredMsg) =>
  z
    .string()
    .trim()
    .max(20)
    .refine((v) => (requiredMsg ? v.length > 0 : true), requiredMsg ?? "")
    .refine(
      (v) => v === "" || INDIAN_PHONE.test(v) || ANY_PHONE.test(v),
      "Enter a valid mobile number, e.g. 98100 12345.",
    );
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+){0,9}$/, "Unknown service.");

/** Time slots offered on the booking form. */
export const TIME_SLOTS = [
  "Early morning (before 8 am)",
  "Morning (8 am – 11 am)",
  "Late morning (11 am – 1 pm)",
  "Afternoon (1 pm – 4 pm)",
  "Evening (4 pm – 7 pm)",
  "Late evening (after 7 pm)",
  "Flexible – please call me",
];

/** YYYY-MM-DD, today or later (checked against the server's date in IST, with one day of slack). */
const isoDate = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date.")
  .refine((v) => !Number.isNaN(Date.parse(`${v}T00:00:00Z`)), "Choose a valid date.")
  .refine((v) => {
    const d = Date.parse(`${v}T00:00:00Z`);
    const now = Date.now();
    return d >= now - 2 * 86_400_000 && d <= now + 400 * 86_400_000;
  }, "Choose a date from today up to a year ahead.");

const antiSpam = {
  website: z.string().max(200).default(""), // honeypot
  startedAt: z.number().int().nonnegative().default(0),
  turnstileToken: z.string().max(2048).default(""),
  source: z
    .string()
    .max(200)
    .default("")
    .transform((v) => (v.startsWith("/") && !v.startsWith("//") ? v : "")),
};

export const ENQUIRY_TYPES = ["BOOKING", "CONTACT", "CALLBACK"];

export const bookingSchema = z.strictObject({
  type: z.literal("BOOKING"),
  services: z
    .array(slug)
    .min(1, "Choose at least one service.")
    .max(8, "Up to 8 services in one booking request.")
    .transform((list) => [...new Set(list)]),
  name: required(80, "Enter your name."),
  phone: phone("Enter your mobile number so we can confirm the booking."),
  email: optionalEmail,
  preferredDate: isoDate,
  preferredTime: z.enum(TIME_SLOTS, { error: "Choose a preferred time." }),
  area: required(120, "Enter your locality or area."),
  address: required(400, "Enter the address where we should come."),
  people: z.coerce.number().int().min(1, "At least 1 person.").max(20, "For more than 20 people, call us.").default(1),
  message: text(1500, "Message").default(""),
  ...antiSpam,
});

export const contactSchema = z.strictObject({
  type: z.literal("CONTACT"),
  name: required(80, "Enter your name."),
  phone: phone("Enter your mobile number."),
  email: optionalEmail,
  area: text(120, "Area").default(""),
  message: required(2000, "Write your message."),
  ...antiSpam,
});

export const callbackSchema = z.strictObject({
  type: z.literal("CALLBACK"),
  name: required(80, "Enter your name."),
  phone: phone("Enter the number we should call."),
  email: optionalEmail,
  area: text(120, "Area").default(""),
  message: text(300, "Topic").default(""),
  ...antiSpam,
});

export const enquirySchema = z.discriminatedUnion("type", [bookingSchema, contactSchema, callbackSchema]);

/** Admin: status changes, assignment, notes. */
export const ENQUIRY_STATUSES = ["NEW", "CONTACTED", "CONFIRMED", "COMPLETED", "CANCELLED", "SPAM", "CLOSED"];
export const enquiryUpdateSchema = z.strictObject({
  status: z.enum(ENQUIRY_STATUSES).optional(),
  assignedToId: z
    .string()
    .regex(/^c[a-z0-9]{20,32}$/)
    .nullable()
    .optional(),
});
export const enquiryNoteSchema = z.strictObject({ text: required(2000, "Write the note.") });
