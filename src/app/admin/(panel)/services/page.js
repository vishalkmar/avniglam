import { Suspense } from "react";

import { Skeleton } from "@/components/ui/Static";
import { requirePermissionPage } from "@/lib/auth/guard";
import { can } from "@/lib/auth/permissions";
import { db } from "@/lib/db";

import { ServicesManager } from "./ServicesManager";

export const metadata = { title: "Services" };

async function Content() {
  const user = await requirePermissionPage("read", "services", "/admin/services");
  const categories = await db.serviceCategory.findMany({
    where: { deletedAt: null },
    orderBy: [{ order: "asc" }],
    select: { id: true, name: true },
  });
  return <ServicesManager categories={categories} perms={{ create: can(user, "create", "services"), update: can(user, "update", "services"), publish: can(user, "publish", "services"), delete: can(user, "delete", "services") }} />;
}

export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Content />
      </Suspense>
    </div>
  );
}
