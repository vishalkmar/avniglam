import { Suspense } from "react";

import { TestimonialsEditor } from "@/components/admin/CollectionEditors";
import { PageHeader } from "@/components/admin/EmptyState";
import { Skeleton } from "@/components/ui/Static";
import { requirePermissionPage } from "@/lib/auth/guard";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Reviews" };

async function Content() {
  const user = await requirePermissionPage("read", "pages", "/admin/testimonials");
  return <TestimonialsEditor canEdit={can(user, "update", "pages")} />;
}

export default function Page() {
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Reviews" description="What real clients say about Avni Glam. Only real words, shared with permission." />
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Content />
      </Suspense>
    </div>
  );
}
