import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/Static";
import { requirePermissionPage } from "@/lib/auth/guard";
import { can } from "@/lib/auth/permissions";
import { db } from "@/lib/db";

import { ServiceEditor } from "./ServiceEditor";

export const metadata = { title: "Service" };

async function Content({ params }) {
  const { id } = await params;
  const isNew = id === "new";
  if (!isNew && !/^c[a-z0-9]{20,32}$/.test(id)) notFound();
  const user = await requirePermissionPage(isNew ? "create" : "read", "services", `/admin/services/${id}`);
  const categories = await db.serviceCategory.findMany({
    where: { deletedAt: null },
    orderBy: [{ order: "asc" }],
    select: { id: true, name: true, slug: true },
  });
  return (
    <ServiceEditor
      serviceId={isNew ? null : id}
      categories={categories}
      perms={{
        update: can(user, isNew ? "create" : "update", "services"),
        publish: can(user, "publish", "services"),
        create: can(user, "create", "services"),
        delete: can(user, "delete", "services"),
      }}
    />
  );
}

export default function ServicePage({ params }) {
  return (
    <div className="mx-auto max-w-5xl">
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Content params={params} />
      </Suspense>
    </div>
  );
}
