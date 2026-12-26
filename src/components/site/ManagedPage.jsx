import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageStyle, SectionRenderer } from "@/components/sections/SectionRenderer";
import { getPreviewPage, getPublishedPage } from "@/lib/pages";
import { TEMPLATES } from "@/lib/pages-shared";
import { isPreview } from "@/lib/preview";
import { normaliseSection } from "@/lib/sections/registry";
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

/** Metadata of a template route: the template's SEO fields over the route's own defaults. */
export async function templateMetadata(name, defaults) {
  return { ...defaults, ...(await managedMetadata(name, defaults.alternates?.canonical ?? TEMPLATES[name].path)) };
}

/** Page metadata from the page's SEO fields (falls back to site defaults). */
export async function managedMetadata(slug, canonical) {
  const page = await getPublishedPage(slug);
  const seo = page?.seo ?? {};
  const share = seo.ogImageId ? await getMedia(seo.ogImageId) : null;
  return {
    ...(seo.title ? { title: { absolute: seo.title } } : {}),
    ...(seo.description ? { description: seo.description } : {}),
    alternates: { canonical },
    ...(seo.noindex ? { robots: { index: false } } : {}),
    ...(share ? { openGraph: { images: [share.url] } } : {}),
  };
}
