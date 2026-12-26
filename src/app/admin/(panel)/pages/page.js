import { FileText } from "lucide-react";
import { Suspense } from "react";

import { EmptyState, PageHeader } from "@/components/admin/EmptyState";
import { Skeleton } from "@/components/ui/Static";
import { requirePermissionPage } from "@/lib/auth/guard";
import { can } from "@/lib/auth/permissions";
import { db } from "@/lib/db";
import { pagePublicPath } from "@/lib/pagePath";
import { TEMPLATES } from "@/lib/pages-shared";

import { PagesList } from "./PagesList";

export const metadata = { title: "Pages" };

/** First library photo used in a page's sections, for its card. */
function firstImageId(sections) {
  let found = null;
  const walk = (v) => {
    if (found || !v || typeof v !== "object") return;
    if (Array.isArray(v)) return v.forEach(walk);
    if (typeof v.imageId === "string") found = v.imageId;
    Object.values(v).forEach(walk);
  };
  sections.forEach((s) => walk(s.data));
  return found;
}

async function List() {
  const user = await requirePermissionPage("read", "pages", "/admin/pages");
  const rows = await db.page.findMany({
    where: { deletedAt: null },
    orderBy: [{ slug: "asc" }],
    select: {
      id: true,
      slug: true,
      kind: true,
      title: true,
      status: true,
      publishedAt: true,
      draftAt: true,
      sections: { orderBy: { order: "asc" }, select: { data: true } },
    },
  });
  if (!rows.length)
    return (
      <EmptyState
        icon={FileText}
        title="No pages yet"
        text="Run the database seed to create the home page."
      />
    );
  const thumbIds = rows.map((p) => firstImageId(p.sections));
  const media = await db.mediaAsset.findMany({
    where: { id: { in: thumbIds.filter(Boolean) }, deletedAt: null },
    select: { id: true, url: true },
  });
  const url = new Map(
    media.map((m) => [
      m.id,
      m.url.replace("/image/upload/", "/image/upload/f_auto,q_auto,c_fill,w_480,h_270/"),
    ]),
  );
  const pages = rows
    .map((p, i) => ({
      id: p.id,
      title: p.title,
      status: p.status,
      publishedAt: p.publishedAt,
      draftAt: p.draftAt,
      path: pagePublicPath(p.slug),
      sections: p.sections.length,
      legal: p.slug.startsWith("legal-"),
      thumb: url.get(thumbIds[i]) ?? null,
      home: p.slug === "home",
      template: p.kind === "TEMPLATE" ? (TEMPLATES[p.slug]?.label ?? p.title) : null,
    }))
    .sort((a, b) => Number(b.home) - Number(a.home) || a.title.localeCompare(b.title));
  return (
    <PagesList
      pages={pages}
      canCreate={can(user, "create", "pages")}
      canPublish={can(user, "publish", "pages")}
    />
  );
}

export default function PagesIndex() {
  return (
    <>
      <PageHeader
        title="Pages"
        description="Website pages built from sections. Open a page to change its text, photos and sections, or create a new one."
      />
      <Suspense fallback={<Skeleton className="h-40" />}>
        <List />
      </Suspense>
    </>
  );
}
