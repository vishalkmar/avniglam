import { Suspense } from "react";

import { PageHeader } from "@/components/admin/EmptyState";
import { Skeleton } from "@/components/ui/Static";
import { requirePermissionPage } from "@/lib/auth/guard";
import { can } from "@/lib/auth/permissions";

import { SiteTextsManager } from "./SiteTextsManager";

export const metadata = { title: "Site texts" };

async function Guarded() {
  const user = await requirePermissionPage("read", "siteSettings", "/admin/site-texts");
  return <SiteTextsManager canEdit={can(user, "update", "siteSettings")} />;
}

/** Every short text of the website: buttons, labels, fixed page headings, messages (CMS phase 7). */
export default function SiteTextsPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Site texts" description="Buttons, labels and messages across the website. Change the words; an empty box returns to the original." />
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Guarded />
      </Suspense>
    </div>
  );
}
