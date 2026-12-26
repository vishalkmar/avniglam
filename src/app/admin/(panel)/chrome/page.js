import { Suspense } from "react";

import { PageHeader } from "@/components/admin/EmptyState";
import { Skeleton } from "@/components/ui/Static";
import { requirePermissionPage } from "@/lib/auth/guard";
import { can } from "@/lib/auth/permissions";

import { ChromeEditor } from "./ChromeEditor";

export const metadata = { title: "Header & footer" };

async function Guarded() {
  const user = await requirePermissionPage("read", "siteSettings", "/admin/chrome");
  return <ChromeEditor canEditSettings={can(user, "update", "siteSettings")} canEditMenus={can(user, "update", "menus")} />;
}

/** Top bar, header, menus, footer, social links and floating buttons in one place (CMS phase 8). */
export default function ChromePage() {
  return (
    <div className="mx-auto max-w-[1400px]">
      <PageHeader title="Header & footer" description="Everything that appears on every page: the top strip, the header and its menu, the footer and the floating WhatsApp button." />
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Guarded />
      </Suspense>
    </div>
  );
}
