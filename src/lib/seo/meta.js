import "server-only";

import { siteUrl } from "@/lib/env";
import { getMedia, getSetting } from "@/lib/site-data";

/**
 * Full metadata for one page (Next.js Metadata API): title, description, canonical, Open Graph and Twitter.
 * A page's openGraph replaces the layout's (Next merges it shallowly), so every page sends the whole set here:
 * site name, locale, type, its own title, description, URL and share image. Wording comes from the caller
 * (the page's own SEO fields or the route defaults); the share image falls back to Settings > SEO, then the logo.
 */
export async function pageMetadata({ title, absoluteTitle, description, path, image = null, type = "website", noindex = false }) {
  const seo = await getSetting("seo");
  const base = siteUrl();
  const share = image ?? (seo.ogImageId ? await getMedia(seo.ogImageId) : null);
  const img = share?.url
    ? { url: share.url, width: share.width ?? undefined, height: share.height ?? undefined, alt: share.alt || title || seo.siteName }
    : { url: `${base}/brand/avni-glam-logo.png`, width: 1024, height: 1024, alt: seo.siteName };
  // No page title (home): the site's default title, as written in Settings > SEO.
  const abs = absoluteTitle ?? (title ? null : seo.defaultTitle);
  const fullTitle = abs ?? seo.titleTemplate.replace("%s", title);
  const desc = clip(description || seo.defaultDescription);
  return {
    title: abs ? { absolute: abs } : title,
    description: desc,
    alternates: { canonical: path },
    openGraph: { type, siteName: seo.siteName, locale: "en_IN", url: path, title: fullTitle, description: desc, images: [img] },
    twitter: { card: "summary_large_image", title: fullTitle, description: desc, images: [img.url] },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

/** "Krishna Nagar, Jagat Puri, Delhi" style place words from Business details (for default titles and descriptions). */
export async function placeWords() {
  const b = await getSetting("business");
  const city = b.address?.city || "";
  const areas = (b.areaList ?? []).filter(Boolean);
  return { city, areas, where: areas.length ? `${areas.join(", ")}${city ? ` and nearby ${city}` : ""}` : city };
}

/** A description kept within 160 characters, cut at a word. */
export function clip(text, max = 160) {
  const t = (text ?? "").replace(/\s+/g, " ").trim();
  return t.length <= max ? t : `${t.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

/**
 * A page description that always carries the local facts (areas, duration, price): the owner's text when it is
 * already full (120+ characters), otherwise their text shortened as needed, then the facts, within 160 characters.
 * The generic closing "Book … at home with Avni Glam." is the first thing dropped for room.
 */
export function localDescription(own, facts) {
  const text = (own ?? "").replace(/\s+/g, " ").trim();
  if (!facts) return clip(text);
  if (text.length >= 120 && text.length <= 160) return text;
  let base = text;
  if (`${base} ${facts}`.length > 160) base = base.replace(/\s*Book [^.]* with [^.]*\.$/i, "");
  const room = 160 - facts.length - 1;
  if (base.length > room) base = clip(base, room);
  return [base, facts].filter(Boolean).join(" ");
}
