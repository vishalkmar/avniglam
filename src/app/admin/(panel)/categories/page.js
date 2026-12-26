import { Palette, Plus } from "lucide-react";
import { Suspense } from "react";

import { PageHeader } from "@/components/admin/EmptyState";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Static";
import { requirePermissionPage } from "@/lib/auth/guard";
import { can } from "@/lib/auth/permissions";
import { getGroups } from "@/lib/catalogue/groups-server";

import { CategoriesManager } from "./CategoriesManager";

export const metadata = { title: "Categories" };

async function Content() {
  const user = await requirePermissionPage("read", "categories", "/admin/categories");
  return (
    <>
      <PageHeader
        title="Categories"
        description="Service categories in their groups, as on the website. Drag to change the order. The layout of every category page is in Pages > Fixed pages > Category pages."
        actions={
          <>
            <Button href="/admin/settings/groups" size="sm" variant="secondary">
              <Palette aria-hidden="true" /> Edit groups
            </Button>
            {can(user, "create", "categories") ? (
              <Button href="/admin/categories/new" size="sm">
                <Plus aria-hidden="true" /> New category
              </Button>
            ) : null}
          </>
        }
      />
      <CategoriesManager canEdit={can(user, "update", "categories")} groups={(await getGroups()).map(({ key, name, text, tint, soft }) => ({ key, name, text, tint, soft }))} />
    </>
  );
}

export default function CategoriesPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Content />
      </Suspense>
    </div>
  );
}
