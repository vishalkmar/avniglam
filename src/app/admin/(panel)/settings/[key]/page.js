import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageHeader } from "@/components/admin/EmptyState";
import { SETTINGS_FIELDS } from "@/components/admin/settings/fields";
import { SETTINGS_GROUPS, SETTINGS_LABELS } from "@/components/admin/settings/navigation";
import { Skeleton } from "@/components/ui/Static";
import { requirePermissionPage } from "@/lib/auth/guard";
import { can } from "@/lib/auth/permissions";
import { SETTINGS } from "@/lib/settings/schemas";

import { SettingsEditor } from "./SettingsEditor";

async function Content({ params }) {
  const { key } = await params;
  if (!Object.hasOwn(SETTINGS, key)) notFound();
  const user = await requirePermissionPage("read", SETTINGS[key].resource, `/admin/settings/${key}`);
  return (
    <>
      <Link href="/admin/settings" className="mb-5 inline-flex text-sm font-medium text-muted hover:text-primary">← All settings</Link>
      <PageHeader title={SETTINGS_LABELS[key] ?? SETTINGS[key].label} description={SETTINGS_FIELDS[key].description} />
      <div className="grid items-start gap-6 xl:grid-cols-[200px_minmax(0,1fr)]">
        <nav aria-label="Settings" className="flex gap-2 overflow-x-auto rounded-card border border-line bg-card p-3 xl:sticky xl:top-20 xl:flex-col xl:gap-5">
          {SETTINGS_GROUPS.map((group) => {
            const keys = group.keys.filter((k) => can(user, "read", SETTINGS[k].resource));
            if (!keys.length) return null;
            return <div key={group.title} className="shrink-0">
              <p className="mb-2 hidden px-2 text-xs font-semibold text-muted xl:block">{group.title}</p>
              <div className="flex gap-1 xl:flex-col">{keys.map((k) => (
                <Link key={k} href={`/admin/settings/${k}`} aria-current={key === k ? "page" : undefined}
                  className={`rounded-md px-3 py-2 text-sm ${key === k ? "bg-blush font-semibold text-primary" : "text-muted hover:bg-surface hover:text-ink"}`}>
                  {SETTINGS_LABELS[k] ?? SETTINGS[k].label}
                </Link>
              ))}</div>
            </div>;
          })}
        </nav>
        <div className="min-w-0"><SettingsEditor key={key} settingKey={key} canEdit={can(user, "update", SETTINGS[key].resource)} /></div>
      </div>
    </>
  );
}

export default function SettingsKeyPage({ params }) {
  return (
    <div className="min-w-0">
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Content params={params} />
      </Suspense>
    </div>
  );
}
