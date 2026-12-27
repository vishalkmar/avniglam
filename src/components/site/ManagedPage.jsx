import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageStyle, SectionRenderer } from "@/components/sections/SectionRenderer";
import { getPreviewPage, getPublishedPage } from "@/lib/pages";
import { TEMPLATES } from "@/lib/pages-shared";
import { isPreview } from "@/lib/preview";
import { normaliseSection } from "@/lib/sections/registry";
import { clip, pageMetadata, placeWords } from "@/lib/seo/meta";
import { currentYear } from "@/lib/site-chrome";
import { getMedia } from "@/lib/site-data";

import { EditBridge } from "./EditBridge";
import { PreviewBanner } from "./PreviewBanner";

async function Live({ slug, fallbackLayout, fallbackTitle = "Home" }) {
  const [page, year] = await Promise.all([getPublishedPage(slug), currentYear()]);
  if (!page) {
    if (!fallbackLayout) notFound();
    // The page row is missing (fresh database): render the built-in default copy instead of a blank page.
    const sections = fallbackLayout.map((type, i) => ({
      id: `default-${i}`,
      type,
      data: normaliseSection(type, null),
    }));
    return <SectionRenderer sections={sections} year={year} page={{ title: fallbackTitle, slug }} />;
  }
  return (
    <PageStyle style={page.style}>
      <SectionRenderer sections={page.sections} year={year} page={{ title: page.title, slug: page.slug }} />
    </PageStyle>
  );
}

async function Preview({ slug, fallbackLayout, fallbackTitle }) {
  if (!(await isPreview())) return <Live slug={slug} fallbackLayout={fallbackLayout} fallbackTitle={fallbackTitle} />;
  const [page, year] = await Promise.all([getPreviewPage(slug), currentYear()]);
  if (!page) notFound();
  return (
    <>
      <PreviewBanner isDraft={page.isDraft} />
      <EditBridge />
      <PageStyle style={page.style}>
        <SectionRenderer sections={page.sections} year={year} page={{ title: page.title, slug: page.slug }} />
      </PageStyle>
    </>
  );
}

/**
 * A page built from admin-managed sections. Visitors get the published, cached version. When draft
 * mode is on AND the request has an admin session, the unpublished draft is shown with a banner.
 */
export async function ManagedPage({ slug, fallbackLayout = null, fallbackTitle }) {
  const { isEnabled } = await draftMode();
  if (isEnabled) {
    return (
      <Suspense fallback={null}>
        <Preview slug={slug} fallbackLayout={fallbackLayout} fallbackTitle={fallbackTitle} />
      </Suspense>
    );
  }
  return <Live slug={slug} fallbackLayout={fallbackLayout} fallbackTitle={fallbackTitle} />;
}

/** A fixed route drawn from its template page (lib/pages-shared.js TEMPLATES); today's layout until one exists. */
export function TemplatePage({ name }) {
  const t = TEMPLATES[name];
  return <ManagedPage slug={name} fallbackLayout={t.layout} fallbackTitle={t.title} />;
}

/**
 * Metadata of a template route: the template's own SEO fields, else the route's defaults. `defaults` may be a
 * function of the place words from Business details ({ city, areas, where }) so local wording stays in one place.
 */
export async function templateMetadata(name, defaults) {
  const d = typeof defaults === "function" ? defaults(await placeWords()) : defaults;
  return managedMetadata(name, d.alternates?.canonical ?? TEMPLATES[name].path, { title: d.title, description: d.description, noindex: name === "not-found" });
}

/**
 * Page metadata from the page's SEO fields, falling back to `fallback` ({ title, description }) and then the
 * page title and site defaults. Always the full set: canonical, Open Graph, Twitter (lib/seo/meta.js).
 */
export async function managedMetadata(slug, canonical, fallback = {}) {
  const page = await getPublishedPage(slug);
  const seo = page?.seo ?? {};
  const share = seo.ogImageId ? await getMedia(seo.ogImageId) : null;
  return pageMetadata({
    ...(seo.title ? { absoluteTitle: seo.title } : slug === "home" ? {} : { title: fallback.title ?? page?.title }),
    description: seo.description || fallback.description,
    path: canonical,
    image: share,
    noindex: Boolean(seo.noindex || fallback.noindex),
  });
}
