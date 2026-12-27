import "server-only";

import { after } from "next/server";

import { audit } from "@/lib/audit";
import { invalidate, TAGS } from "@/lib/cache";
import { db } from "@/lib/db";
import { HttpError } from "@/lib/http";
import { assertUsableMedia } from "@/lib/media/service";
import { pagePublicPath } from "@/lib/pagePath";
import { templateProblem } from "@/lib/pages-shared";
import { saveRevision } from "@/lib/revisions";
import { normaliseSection, templatesOf } from "@/lib/sections/registry";
import { submitToIndexNow } from "@/lib/seo/indexnow";
import { idSchema } from "@/lib/validation/auth";
import { pageDraftSchema } from "@/lib/validation/pages";

/** Page as the editor sees it: the draft if there is one, otherwise the live content. */
export async function loadPageForEditor(id) {
  if (!idSchema.safeParse(id).success) throw new HttpError(404);
  const page = await db.page.findFirst({
    where: { id, deletedAt: null },
    include: { sections: { orderBy: { order: "asc" } } },
  });
  if (!page) throw new HttpError(404);
  const live = {
    title: page.title,
    seo: {
      title: page.seo?.title ?? "",
      description: page.seo?.description ?? "",
      noindex: Boolean(page.seo?.noindex),
      ogImageId: page.seo?.ogImageId ?? null,
    },
    ...(page.style ? { style: page.style } : {}),
    sections: page.sections.map((s) => ({
      id: s.id,
      type: s.type,
      isVisible: s.isVisible,
      data: normaliseSection(s.type, s.data),
    })),
  };
  return { page, live, draft: page.draftData ?? null };
}

/** Template pages keep their data block; template-only blocks stay on their own template. */
export function assertTemplateRules(page, sections) {
  const problem = templateProblem(page.kind === "TEMPLATE" ? page.slug : null, sections, templatesOf);
  if (problem) throw new HttpError(400, problem);
}

/** Every image referenced by the sections (and the page background) must exist and have alt text. */
export async function assertSectionMedia(sections, pageStyle) {
  if (pageStyle?.background?.imageId) await assertUsableMedia(pageStyle.background.imageId, "image");
  // (the share photo is checked by the caller with the SEO fields)
  for (const s of sections) {
    for (const key of ["imageId"]) {
      if (s.data?.[key]) await assertUsableMedia(s.data[key], "image");
    }
    if (s.data?._style?.background?.imageId) await assertUsableMedia(s.data._style.background.imageId, "image");
    // Photos inside cards and people (feature grid, team, ...).
    for (const item of Array.isArray(s.data?.items) ? s.data.items : []) {
      if (item?.imageId) await assertUsableMedia(item.imageId, "image");
    }
    // Downloads section: every file must be a live PDF.
    for (const item of s.type === "downloads" ? (s.data?.items ?? []) : []) {
      if (item.mediaId) await assertUsableMedia(item.mediaId, "pdf");
    }
  }
}

export function editorShape({ page, live, draft }) {
  return {
    changes: countChanges(live, draft),
    publishAt: page.publishAt ?? null,
    id: page.id,
    slug: page.slug,
    kind: page.kind,
    status: page.status,
    publishedAt: page.publishedAt,
    draftAt: page.draftAt,
    content: draft ?? live,
    hasDraft: Boolean(draft),
  };
}

/**
 * Make a page's saved draft live in one transaction: checked again (it may be older than today's rules),
 * stored as the page's sections, a revision kept, an old redirect from its address removed, caches expired.
 * Throws HttpError when there is nothing to publish or the draft is not valid. Used by Publish, Publish all
 * and scheduled publishing.
 */
export async function publishPage({ id, actorId, note = "Published", action = "page.publish" }) {
  const { page, draft } = await loadPageForEditor(id);
  if (!draft) throw new HttpError(400, "There are no unpublished changes. Save a draft first.");
  const checked = pageDraftSchema.safeParse(draft);
  if (!checked.success) throw new HttpError(400, "The draft has invalid fields. Open the page, fix them and save again.");
  const content = checked.data;
  assertTemplateRules(page, content.sections);
  await assertSectionMedia(content.sections, content.style);
  if (content.seo.ogImageId) await assertUsableMedia(content.seo.ogImageId, "image");
  await db.$transaction(async (tx) => {
    await tx.section.deleteMany({ where: { pageId: page.id } });
    await tx.section.createMany({ data: content.sections.map((s, order) => ({ pageId: page.id, type: s.type, order, isVisible: s.isVisible, data: s.data })) });
    await tx.page.update({
      where: { id: page.id },
      data: { title: content.title, seo: content.seo, style: content.style ?? null, status: "PUBLISHED", publishedAt: new Date(), publishAt: null, draftData: null, draftAt: null, draftById: null },
    });
    await tx.redirect.deleteMany({ where: { fromPath: pagePublicPath(page.slug) } });
    await saveRevision({ entity: "page", entityId: page.id, data: content, authorId: actorId, note }, tx);
  });
  invalidate(TAGS.page(page.slug), TAGS.pages, TAGS.redirects);
  if (page.kind === "PAGE") after(() => submitToIndexNow([pagePublicPath(page.slug)]));
  await audit({ actorId, action, entity: "Page", entityId: page.id, diff: { slug: page.slug, sections: content.sections.length } });
  return page;
}

/** Publish every page whose scheduled time has passed. Returns the slugs published and any that failed. */
export async function publishDuePages() {
  const due = await db.page.findMany({ where: { deletedAt: null, publishAt: { lte: new Date() }, draftData: { not: null } }, select: { id: true, slug: true } });
  const done = [];
  const failed = [];
  for (const p of due) {
    try {
      await publishPage({ id: p.id, actorId: null, note: "Scheduled publish", action: "page.publish_scheduled" });
      done.push(p.slug);
    } catch (err) {
      await db.page.update({ where: { id: p.id }, data: { publishAt: null } });
      failed.push({ slug: p.slug, error: err.message });
    }
  }
  return { done, failed };
}

/** Blocks and fields that differ between the draft and the live page ("3 changes"). */
export function countChanges(live, draft) {
  if (!draft) return 0;
  let n = 0;
  if (draft.title !== live.title) n++;
  if (JSON.stringify(draft.seo ?? {}) !== JSON.stringify(live.seo ?? {})) n++;
  if (JSON.stringify(draft.style ?? null) !== JSON.stringify(live.style ?? null)) n++;
  const a = draft.sections ?? [];
  const b = live.sections ?? [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i];
    const y = b[i];
    if (!x || !y || x.type !== y.type || x.isVisible !== y.isVisible || JSON.stringify(x.data) !== JSON.stringify(y.data)) n++;
  }
  return n;
}
