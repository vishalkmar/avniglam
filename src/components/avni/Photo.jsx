import "server-only";

import { getMedia } from "@/lib/site-data";
import { STOCK } from "@/lib/stockImages";

import { AnyImage } from "./AnyImage";

/** Resolve a section's photo: the uploaded media asset if any, else the chosen stock photo. */
export async function resolvePhoto(imageId, stock, fallback = STOCK.cosmeticsPink) {
  const asset = imageId ? await getMedia(imageId) : null;
  if (asset) return { asset, stock: null, src: asset.url, alt: asset.alt };
  const s = STOCK[stock] ?? fallback;
  return { asset: null, stock: s, src: s.src, alt: s.alt };
}

/** Server component: uploaded photo or stock photo, filling its (relative, sized) parent. */
export async function Photo({ imageId, stock, fallback, sizes = "100vw", priority = false, className }) {
  const p = await resolvePhoto(imageId, stock, fallback);
  return <AnyImage asset={p.asset} stock={p.stock} sizes={sizes} priority={priority} className={className} />;
}
