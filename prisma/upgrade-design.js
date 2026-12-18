/**
 * Design refresh for a database that was seeded earlier (npm run db:design): makes the first theme
 * preset live and lays out the home and About pages again from the current section defaults.
 * It REPLACES the sections of those two pages; services, prices, bookings, users, media and settings
 * are left alone.
 */
import { PrismaClient } from "@prisma/client";

import { HOME_LAYOUT, SECTIONS } from "../src/lib/sections/registry.js";
import { THEME_PRESETS } from "../src/lib/theme/presets.js";
import { MANAGED_PAGES } from "./seed-pages.js";
import { assertSeedAllowed } from "./seed-utils.js";

assertSeedAllowed();
const db = new PrismaClient();
const preset = THEME_PRESETS[0];
const layout = [
  { slug: "home", sections: HOME_LAYOUT.map((type) => ({ type, data: SECTIONS[type].defaults })) },
  MANAGED_PAGES.find((p) => p.slug === "about"),
];
await db.$transaction(async (tx) => {
  await tx.theme.updateMany({ data: { isActive: false } });
  await tx.theme.upsert({
    where: { slug: preset.slug },
    update: { tokens: preset.tokens, isActive: true },
    create: { slug: preset.slug, name: preset.name, tokens: preset.tokens, isPreset: true, isActive: true },
  });
  for (const p of layout) {
    const page = await tx.page.findUnique({ where: { slug: p.slug }, select: { id: true } });
    if (!page) continue;
    await tx.section.deleteMany({ where: { pageId: page.id } });
    await tx.section.createMany({
      data: p.sections.map((s, order) => ({ pageId: page.id, type: s.type, order, isVisible: true, data: s.data })),
    });
  }
});
console.log(`Theme "${preset.name}" is live; home (${HOME_LAYOUT.length} sections) and About refreshed.`);
await db.$disconnect();
