import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/Static";
import { requirePermissionPage } from "@/lib/auth/guard";
import { can } from "@/lib/auth/permissions";
import { db } from "@/lib/db";
import { pagePublicPath } from "@/lib/pagePath";
import { TEMPLATES } from "@/lib/pages-shared";

import { VisualEditor } from "./VisualEditor";

export const metadata = { title: "Visual editor" };

const LIVE = { status: "PUBLISHED", deletedAt: null };

async function Content({ params }) {
  const { id } = await params;
  if (!/^c[a-z0-9]{20,32}$/.test(id)) notFound();
  const user = await requirePermissionPage("read", "pages", `/admin/editor/${id}`);
  const [page, pages] = await Promise.all([
    db.page.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, slug: true, kind: true, title: true },
    }),
    db.page.findMany({
      where: { deletedAt: null },
      orderBy: [{ kind: "asc" }, { title: "asc" }],
      select: { id: true, slug: true, kind: true, title: true },
    }),
  ]);
  if (!page) notFound();
  // Category and service templates have no address of their own: they are shown on a chosen item.
  const items =
    page.slug === "category"
      ? (
          await db.serviceCategory.findMany({
            where: LIVE,
            orderBy: [{ group: "asc" }, { order: "asc" }],
            select: { slug: true, name: true },
          })
        ).map((c) => ({ path: `/services/${c.slug}`, name: c.name }))
      : page.slug === "service"
        ? (
            await db.service.findMany({
              where: { ...LIVE, category: LIVE },
              orderBy: { name: "asc" },
              select: { slug: true, name: true },
            })
          ).map((s) => ({ path: `/service/${s.slug}`, name: s.name }))
        : null;
  const label = (p) => (p.kind === "TEMPLATE" ? (TEMPLATES[p.slug]?.label ?? p.title) : p.title);
  return (
    <VisualEditor
      page={{
        id: page.id,
        slug: page.slug,
        kind: page.kind,
        title: label(page),
        path: items ? null : pagePublicPath(page.slug),
      }}
      pages={pages.map((p) => ({
        id: p.id,
        title: label(p),
        group:
          p.kind === "TEMPLATE"
            ? "Fixed pages"
            : p.slug.startsWith("legal-")
              ? "Legal pages"
              : "Website pages",
      }))}
      items={items}
      perms={{ update: can(user, "update", "pages"), publish: can(user, "publish", "pages") }}
    />
  );
}

export default function EditorPage({ params }) {
  return (
    <Suspense fallback={<Skeleton className="fixed inset-0 z-50" />}>
      <Content params={params} />
    </Suspense>
  );
}
