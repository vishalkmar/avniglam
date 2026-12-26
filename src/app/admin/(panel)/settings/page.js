import {
  BarChart3,
  Building2,
  ChevronRight,
  Construction,
  FolderTree,
  Globe,
  Images,
  Inbox,
  PanelBottom,
  PanelTop,
  Search,
  Settings2,
  Share2,
  ShieldBan,
  Upload,
} from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { PageHeader } from "@/components/admin/EmptyState";
import { SETTINGS_FIELDS } from "@/components/admin/settings/fields";
import { SETTINGS_GROUPS, SETTINGS_LABELS } from "@/components/admin/settings/navigation";
import { IconBox, Skeleton } from "@/components/ui/Static";
import { requirePermissionPage } from "@/lib/auth/guard";
import { can } from "@/lib/auth/permissions";
import { SETTINGS } from "@/lib/settings/schemas";

import { CachePurge } from "./CachePurge";

export const metadata = { title: "Settings" };

const ICONS = {
  groups: FolderTree,
  business: Building2,
  photos: Images,
  topbar: PanelTop,
  header: Globe,
  footer: PanelBottom,
  social: Share2,
  seo: Search,
  analytics: BarChart3,
  maintenance: Construction,
  uploads: Upload,
  enquiries: Inbox,
  abuse: ShieldBan,
};

async function Cards() {
  const user = await requirePermissionPage("read", "siteSettings", "/admin/settings");
  const keys = Object.keys(SETTINGS).filter((k) => can(user, "read", SETTINGS[k].resource));
  return (
    <div className="flex flex-col gap-6">
      {SETTINGS_GROUPS.map((group) => {
        const visible = group.keys.filter((key) => keys.includes(key));
        if (!visible.length) return null;
        return (
          <section key={group.title} className="flex flex-col gap-4">
            <header>
              <h2 className="text-base font-semibold">{group.title}</h2>
              <p className="mt-1 text-sm text-muted">{group.description}</p>
            </header>
      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((key) => (
          <li key={key}>
            <Link
              href={`/admin/settings/${key}`}
              className="flex h-full items-start gap-3 rounded-card border border-line bg-card p-5 transition-colors hover:border-primary/40 hover:bg-blush/30"
            >
              <IconBox icon={ICONS[key] ?? Settings2} className="size-9 bg-surface bg-none text-muted" />
              <span className="flex min-w-0 flex-1 flex-col gap-2">
                <span className="flex items-center justify-between font-semibold text-ink">
                  {SETTINGS_LABELS[key] ?? SETTINGS[key].label}
                  <ChevronRight aria-hidden="true" className="size-4 text-muted" />
                </span>
                <span className="text-sm text-muted">{SETTINGS_FIELDS[key].description}</span>
                {!can(user, "update", SETTINGS[key].resource) ? (
                  <span className="text-[0.75rem] font-semibold text-muted uppercase">View only</span>
                ) : null}
              </span>
            </Link>
          </li>
        ))}
      </ul>
          </section>
        );
      })}
      {can(user, "update", "security") ? <CachePurge /> : null}
    </div>
  );
}

export default function SettingsPage() {
  return (
    <>
      <PageHeader
        title="Business & site settings"
        description="Update your logo, contact details, social links and website preferences."
      />
      <Suspense fallback={<Skeleton className="h-64" />}>
        <Cards />
      </Suspense>
    </>
  );
}
