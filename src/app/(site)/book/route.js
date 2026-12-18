import { getServiceOptions } from "@/lib/catalogue/data";
import { getSiteChrome } from "@/lib/site-chrome";
import { SLUG_RE } from "@/lib/validation/catalogue";
import { serviceMessage, whatsappHref } from "@/lib/whatsapp";

/**
 * GET /book — every "Book" button on the site. Opens WhatsApp with a ready message; ?service=<slug>
 * names that service. The target is always wa.me with the owner's number, never a value from the URL.
 */
export async function GET(request) {
  const slug = new URL(request.url).searchParams.get("service") ?? "";
  const [{ contact, business }, options] = await Promise.all([
    getSiteChrome(),
    SLUG_RE.test(slug) ? getServiceOptions() : [],
  ]);
  const name = options.find((o) => o.slug === slug)?.name;
  const to = whatsappHref(contact.whatsapp, serviceMessage(name, business.name)) || "/contact";
  return new Response(null, { status: 307, headers: { location: to, "cache-control": "no-store", "x-robots-tag": "noindex" } });
}
