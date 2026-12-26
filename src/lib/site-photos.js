import "server-only";

import { GROUPS } from "@/lib/catalogue/groups";
import { getMedia, getSetting } from "@/lib/site-data";
import { GROUP_GALLERY, STOCK } from "@/lib/stockImages";

/**
 * Photos that belong to no single service or page: four per service group (category banners, service
 * page side photos, the home group tabs), the categories page banner and the contact page banner.
 * Chosen in Admin > Settings > Site photos; until a spot is filled the bundled photo shows.
 * Every photo comes back as { src, alt } so the banner and collage components take either kind.
 */
const toPhoto = (asset) => (asset ? { src: asset.url, alt: asset.alt } : null);

async function list(items = [], fallback = []) {
  const found = (await Promise.all(items.map((i) => (i?.imageId ? getMedia(i.imageId) : null)))).map(toPhoto).filter(Boolean);
  return found.length ? found : fallback;
}

export async function getSitePhotos() {
  const s = await getSetting("photos");
  const groups = Object.fromEntries(
    await Promise.all(GROUPS.map(async (g) => [g.key, await list(s.groups?.[g.key], GROUP_GALLERY[g.key])])),
  );
  return {
    groups,
    categoriesBanner: await list(s.categoriesBanner, [STOCK.brideGoldVeil, STOCK.hairFlowers, STOCK.creamTexture]),
    contactBanner: toPhoto(s.contactBanner ? await getMedia(s.contactBanner) : null) ?? STOCK.brideSmile,
  };
}
