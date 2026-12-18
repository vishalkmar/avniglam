import "server-only";

import { audit } from "@/lib/audit";
import { requirePermission } from "@/lib/auth/guard";
import { invalidate, TAGS } from "@/lib/cache";
import { db } from "@/lib/db";
import { assertSameOrigin, json, readJson } from "@/lib/http";
import { faqListSchema, testimonialListSchema } from "@/lib/validation/content";

/**
 * Simple ordered lists edited as a whole in the admin (Phase 15 todos 08, 14, 15): FAQs, testimonials,
 * client logos. Each save replaces the list in one transaction (order = array order), clears the
 * public cache and is audited.
 */
export const COLLECTIONS = {
  faqs: {
    resource: "pages",
    schema: faqListSchema,
    tags: [TAGS.faqs],
    entity: "Faq",
    load: () =>
      db.faq.findMany({
        orderBy: { order: "asc" },
        select: { question: true, answer: true, topic: true, isVisible: true },
      }),
    write: (tx, items) => tx.faq.createMany({ data: items.map((f, order) => ({ ...f, order })) }),
    clear: (tx) => tx.faq.deleteMany({}),
  },
  testimonials: {
    resource: "pages",
    schema: testimonialListSchema,
    tags: [TAGS.testimonials],
    entity: "Testimonial",
    load: () =>
      db.testimonial.findMany({
        orderBy: { order: "asc" },
        select: { quote: true, name: true, role: true, company: true, city: true, isVisible: true },
      }),
    write: (tx, items) => tx.testimonial.createMany({ data: items.map((t, order) => ({ ...t, order })) }),
    clear: (tx) => tx.testimonial.deleteMany({}),
  },
};

/** GET handler body: the whole list. */
export async function getCollection(name) {
  const c = COLLECTIONS[name];
  await requirePermission("read", c.resource);
  return json({ ok: true, items: await c.load() });
}

/** PUT handler body: replace the whole list. */
export async function putCollection(name, req) {
  assertSameOrigin(req);
  const c = COLLECTIONS[name];
  const user = await requirePermission("update", c.resource);
  const { items } = await readJson(req, c.schema, { maxBytes: 256 * 1024 });
  if (c.check) await c.check(items);
  await db.$transaction(async (tx) => {
    await c.clear(tx);
    if (items.length) await c.write(tx, items);
  });
  invalidate(...c.tags);
  await audit({
    actorId: user.id,
    action: `${c.entity.toLowerCase()}.update`,
    entity: c.entity,
    entityId: "list",
    diff: { count: items.length },
  });
  return json({ ok: true, items: await c.load() });
}
