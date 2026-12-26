import "./zodConfig.js";

import { z } from "zod";

import { placeholdersOf, TEXT_DEFAULTS } from "../texts/defaults.js";

/**
 * One site text change: { key, value }. An empty value resets the text to its default.
 * The value keeps every {placeholder} of the default, has no markup and respects the text's length.
 */
export const siteTextSchema = z
  .strictObject({
    key: z.string().refine((k) => Object.hasOwn(TEXT_DEFAULTS, k), "Unknown text."),
    value: z.string().trim().max(400),
  })
  .superRefine(({ key, value }, ctx) => {
    const def = TEXT_DEFAULTS[key];
    if (!def || value === "") return;
    if (value.length > def.max) ctx.addIssue({ code: "custom", path: ["value"], message: `Keep it under ${def.max} characters.` });
    if (/[<>]/.test(value)) ctx.addIssue({ code: "custom", path: ["value"], message: "Cannot contain < or >." });
    const missing = placeholdersOf(def.value).filter((p) => !value.includes(p));
    if (missing.length) ctx.addIssue({ code: "custom", path: ["value"], message: `Keep ${missing.join(", ")} in the text: the site fills it in.` });
    const extra = placeholdersOf(value).filter((p) => !placeholdersOf(def.value).includes(p));
    if (extra.length) ctx.addIssue({ code: "custom", path: ["value"], message: `${extra.join(", ")} is not filled in here. Remove it.` });
  });
