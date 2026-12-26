import "../validation/zodConfig.js";

import { z } from "zod";

import { TEMPLATES } from "../pages-shared.js";
import { EXTRA_BLOCK_TYPES, extraBlock, text } from "./categoryContent.js";

/**
 * One service's own page settings, laid over the service template (Admin > Pages > Service pages):
 * a custom badge, the WhatsApp message, related services (automatic or chosen), the services inside a
 * package, where the main photo is framed, template blocks hidden on this page and blocks added to it.
 */

export const SERVICE_HIDEABLE = TEMPLATES.service.layout.filter((t) => t !== TEMPLATES.service.slot);
export { EXTRA_BLOCK_TYPES };

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const serviceContentSchema = z.strictObject({
  badge: text(24),
  whatsappText: text(300),
  relatedMode: z.enum(["auto", "chosen"]).default("auto"),
  related: z.array(slug).max(12).default([]),
  packageItems: z.array(slug).max(12).default([]),
  photoPosition: z.enum(["", "top", "center", "bottom"]).default(""),
  hide: z.array(z.enum(SERVICE_HIDEABLE)).max(SERVICE_HIDEABLE.length).default([]),
  extra: z.array(extraBlock).max(8, "Up to 8 extra blocks.").default([]),
});

export const EMPTY_SERVICE_CONTENT = serviceContentSchema.parse({});

/** Stored JSON (possibly older or partial) as a clean object; never throws. A block that no longer passes is dropped. */
export function readServiceContent(raw) {
  const o = raw && typeof raw === "object" ? raw : {};
  const extra = (Array.isArray(o.extra) ? o.extra : []).flatMap((b) => {
    const r = extraBlock.safeParse(b);
    return r.success ? [r.data] : [];
  });
  const r = serviceContentSchema.safeParse({ ...o, extra });
  return r.success ? r.data : { ...EMPTY_SERVICE_CONTENT, extra };
}

/** CSS object-position for the main photo. */
export const PHOTO_POSITION = { "": "object-[50%_30%]", top: "object-[50%_12%]", center: "object-center", bottom: "object-[50%_85%]" };
