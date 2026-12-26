import "server-only";

import { db } from "@/lib/db";
import { HttpError } from "@/lib/http";
import { assertUsableMedia } from "@/lib/media/service";
import { templateProblem } from "@/lib/pages-shared";
import { normaliseSection, templatesOf } from "@/lib/sections/registry";
import { idSchema } from "@/lib/validation/auth";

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
