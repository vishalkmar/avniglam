import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageHeader } from "@/components/admin/EmptyState";
import { Skeleton } from "@/components/ui/Static";
import { requirePermissionPage } from "@/lib/auth/guard";
import { can } from "@/lib/auth/permissions";
import { db } from "@/lib/db";
import { pagePublicPath } from "@/lib/pagePath";
import { TEMPLATES } from "@/lib/pages-shared";

import { PageEditor } from "./PageEditor";

export const metadata = { title: "Edit page" };

async function Content({ params }) {
  const { id } = await params;
  if (!/^c[a-z0-9]{20,32}$/.test(id)) notFound();
  const user = await requirePermissionPage("read", "pages", `/admin/pages/${id}`);
  const page = await db.page.findFirst({
    where: { id, deletedAt: null },
    select: { title: true, slug: true, kind: true },
  });
  if (!page) notFound();
  // The category template has no address of its own: preview it on the first live category.
  const sample =
    page.slug === "category"
      ? await db.serviceCategory.findFirst({
          where: { status: "PUBLISHED", deletedAt: null },
          orderBy: [{ group: "asc" }, { order: "asc" }],
          select: { slug: true },
        })
      : null;
  const sampleService =
    page.slug === "service"
      ? await db.service.findFirst({
          where: { status: "PUBLISHED", deletedAt: null, category: { status: "PUBLISHED", deletedAt: null } },
          orderBy: [{ featured: "desc" }, { order: "asc" }],
          select: { slug: true },
        })
      : null;
  return (
    <>
      <PageHeader
        title={page.kind === "TEMPLATE" ? (TEMPLATES[page.slug]?.label ?? page.title) : page.title}
        description={
          page.kind === "TEMPLATE"
            ? page.slug === "not-found"
              ? "Shown when an address does not exist."
              : `Layout of ${pagePublicPath(page.slug)}. Its address cannot change.`
            : `Address: ${pagePublicPath(page.slug)}`
        }
      />
      <PageEditor
        pageId={id}
        previewPath={
          sample ? `/services/${sample.slug}` : sampleService ? `/service/${sampleService.slug}` : undefined
        }
        perms={{
          update: can(user, "update", "pages"),
          publish: can(user, "publish", "pages"),
          create: can(user, "create", "pages"),
          delete: can(user, "delete", "pages"),
        }}
      />
    </>
  );
}

export default function EditPagePage({ params }) {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <Content params={params} />
    </Suspense>
  );
}
