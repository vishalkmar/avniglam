import {
  ArrowUpRight,
  CircleCheck,
  CircleDashed,
  FileText,
  FolderTree,
  ImageOff,
  Images,
  IndianRupee,
  MousePointerClick,
  Palette,
  ShieldAlert,
  Sparkles,
  Upload,
} from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { EmptyState, PageHeader } from "@/components/admin/EmptyState";
import { Alert, IconBox, Skeleton } from "@/components/ui/Static";
import { imagesMissingAlt } from "@/lib/admin/dashboard";
import { publishDuePages } from "@/lib/admin/pages";
import { requirePermissionPage } from "@/lib/auth/guard";
import { can } from "@/lib/auth/permissions";
import { remainingRecoveryCodes } from "@/lib/auth/recovery";
import { db } from "@/lib/db";
import { formatNumber } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

const CONTENT_ACTIONS = [
  "page.",
  "section.",
  "service.",
  "category.",
  "media.",
  "theme.",
  "settings.",
  "menu.",
];

/** Starting values from the seed: while they are unchanged the owner still has to enter real ones. */
const SAMPLE_HOURS = "Every day, 8:00 am to 8:00 pm";

/** Request-time helper, kept outside the component body. */
const hoursAgo = (h) => new Date(Date.now() - h * 3600 * 1000);

const when = (d) =>
  new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(d);

/** Readable activity line from an audit action such as "service.update". */
const ACTION_WORDS = {
  create: "added",
  update: "changed",
  delete: "deleted",
  restore: "restored",
  publish: "published",
  activate: "activated",
  upload: "uploaded",
  reorder: "reordered",
};
function describe(action, entity) {
  const [thing, verb = ""] = action.split(".");
  const name =
    {
      page: "Page",
      section: "Section",
      service: "Service",
      category: "Category",
      media: "Photo",
      theme: "Theme",
      settings: "Settings",
      menu: "Menu",
    }[thing] ??
    entity ??
    thing;
  return `${name} ${ACTION_WORDS[verb] ?? verb.replace(/_/g, " ")}`.trim();
}

function Stat({ icon, label, value, note, href }) {
  const body = (
    <div className="flex items-start gap-4">
      <IconBox icon={icon} />
      <div className="flex flex-col">
        <span className="font-display text-[2rem] leading-none text-primary tabular-nums">
          {formatNumber(value)}
        </span>
        <span className="mt-1.5 text-sm font-semibold text-ink">{label}</span>
        {note ? <span className="text-[0.8125rem] text-muted">{note}</span> : null}
      </div>
    </div>
  );
  return href ? (
    <Link href={href} className="block lift surface-card p-5 transition-colors">
      {body}
    </Link>
  ) : (
    <div className="surface-card p-5">{body}</div>
  );
}

function Shortcut({ href, icon: Icon, title, text }) {
  return (
    <Link href={href} className="group flex lift items-center gap-4 surface-card p-5">
      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-blush text-primary">
        <Icon aria-hidden="true" className="size-5" strokeWidth={1.6} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-ink">{title}</span>
        <span className="block text-[0.8125rem] text-muted">{text}</span>
      </span>
      <ArrowUpRight
        aria-hidden="true"
        className="size-4 text-muted transition-colors group-hover:text-primary"
      />
    </Link>
  );
}

async function Dashboard() {
  const user = await requirePermissionPage("read", "dashboard", "/admin");
  // Scheduled pages whose time has passed go live now (besides the nightly check).
  await publishDuePages().catch(() => null);
  const drafts = await db.page.findMany({
    where: { deletedAt: null, draftData: { not: null } },
    select: { id: true, title: true, publishAt: true },
    take: 8,
  });
  const [
    published,
    hidden,
    categories,
    photos,
    pages,
    sampleReviews,
    realReviews,
    business,
    header,
    home,
    lastEdits,
    codesLeft,
    missingAlt,
    securityEvents,
  ] = await Promise.all([
    db.service.count({ where: { status: "PUBLISHED", deletedAt: null } }),
    db.service.count({ where: { status: { not: "PUBLISHED" }, deletedAt: null } }),
    db.serviceCategory.count({ where: { deletedAt: null } }),
    db.mediaAsset.count({ where: { deletedAt: null, type: "IMAGE" } }),
    db.page.count({ where: { deletedAt: null } }),
    db.testimonial.count({ where: { isVisible: true, role: "Sample review" } }),
    db.testimonial.count({ where: { isVisible: true, NOT: { role: "Sample review" } } }),
    db.siteSetting.findUnique({ where: { key: "business" }, select: { value: true } }),
    db.siteSetting.findUnique({ where: { key: "header" }, select: { value: true } }),
    db.page.findUnique({ where: { slug: "home" }, select: { id: true } }),
    db.auditLog.findMany({
      where: { OR: CONTENT_ACTIONS.map((p) => ({ action: { startsWith: p } })) },
      orderBy: { at: "desc" },
      take: 8,
      select: {
        id: true,
        action: true,
        entity: true,
        at: true,
        actor: { select: { name: true, email: true } },
      },
    }),
    remainingRecoveryCodes(user.id),
    can(user, "read", "media") ? imagesMissingAlt() : 0,
    can(user, "read", "audit")
      ? db.auditLog.count({
          where: {
            at: { gte: hoursAgo(24) },
            OR: ["failed", "denied", "locked", "reuse"].map((w) => ({ action: { contains: w } })),
          },
        })
      : 0,
  ]);

  const priceEdits = await db.auditLog.count({ where: { action: { startsWith: "service." } } });
  const checklist = [
    {
      done: priceEdits > 0,
      title: "Enter your real prices",
      text: "Open a service and change its starting price.",
      href: "/admin/services",
    },
    {
      done: realReviews > 0 && sampleReviews === 0,
      title: "Add real client reviews",
      text: "Replace the sample reviews with words from your clients.",
      href: "/admin/testimonials",
    },
    {
      done: Boolean(header?.value?.logoLightId),
      title: "Upload your logo",
      text: "Header settings: logo for light and dark backgrounds.",
      href: "/admin/settings/header",
    },
    {
      done: business?.value?.hours && business.value.hours !== SAMPLE_HOURS,
      title: "Set your working hours",
      text: "Business details: hours shown in the top bar and contact page.",
      href: "/admin/settings/business",
    },
  ];
  const left = checklist.filter((c) => !c.done).length;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={`Good to see you${user.name ? `, ${user.name.split(" ")[0]}` : ""}`}
        description="Your website at a glance."
      />

      {codesLeft < 3 && user.totpEnabled ? (
        <Alert tone="error" title="Few recovery codes left">
          You have {codesLeft} recovery codes left. Create a new set in{" "}
          <Link href="/admin/security" className="font-semibold underline">
            My security
          </Link>
          .
        </Alert>
      ) : null}

      {drafts.length ? (
        <Alert tone="info">
          {drafts.length === 1 ? "1 page has" : `${drafts.length} pages have`} changes not published yet:{" "}
          {drafts.map((p, i) => (
            <span key={p.id}>
              {i ? ", " : ""}
              <Link href={`/admin/pages/${p.id}`} className="font-semibold underline">
                {p.title}
              </Link>
              {p.publishAt ? " (scheduled)" : ""}
            </span>
          ))}
          .
        </Alert>
      ) : null}
      <section aria-label="Shortcuts" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Shortcut
          href={home ? `/admin/editor/${home.id}` : "/admin/editor"}
          icon={MousePointerClick}
          title="Open visual editor"
          text="Click the page to change text, photos and blocks"
        />
        <Shortcut
          href="/admin/services"
          icon={IndianRupee}
          title="Edit prices"
          text="Services, prices and durations"
        />
        <Shortcut
          href="/admin/media"
          icon={Upload}
          title="Upload photos"
          text="Photo library on Cloudinary"
        />
        <Shortcut href="/admin/theme" icon={Palette} title="Change colours" text="Theme, fonts and colours" />
      </section>

      {left ? (
        <section className="surface-card" aria-labelledby="launch-title">
          <h2 id="launch-title" className="border-b border-line px-5 py-4 text-h4 text-primary">
            Before launch · {left} {left === 1 ? "step" : "steps"} left
          </h2>
          <ul className="divide-y divide-line">
            {checklist.map((c) => (
              <li key={c.title}>
                <Link href={c.href} className="flex items-center gap-3 px-5 py-3.5 text-sm hover:bg-surface">
                  {c.done ? (
                    <CircleCheck
                      aria-label="Done"
                      className="size-5 shrink-0 text-success"
                      strokeWidth={1.8}
                    />
                  ) : (
                    <CircleDashed
                      aria-label="To do"
                      className="size-5 shrink-0 text-muted"
                      strokeWidth={1.8}
                    />
                  )}
                  <span className="min-w-0 flex-1">
                    <span
                      className={c.done ? "block text-muted line-through" : "block font-semibold text-ink"}
                    >
                      {c.title}
                    </span>
                    {c.done ? null : <span className="block text-muted">{c.text}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-label="Key numbers" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Stat
          icon={Sparkles}
          label="Services on the website"
          value={published}
          note={hidden ? `${formatNumber(hidden)} hidden or in draft` : undefined}
          href="/admin/services"
        />
        <Stat icon={FolderTree} label="Categories" value={categories} href="/admin/categories" />
        <Stat icon={Images} label="Photos in the library" value={photos} href="/admin/media" />
        <Stat icon={FileText} label="Pages" value={pages} href="/admin/pages" />
        {missingAlt ? (
          <Stat
            icon={ImageOff}
            label="Photos without a description"
            value={missingAlt}
            note="Google and screen readers use it"
            href="/admin/media"
          />
        ) : null}
        {can(user, "read", "audit") && securityEvents ? (
          <Stat
            icon={ShieldAlert}
            label="Security warnings (24 h)"
            value={securityEvents}
            note="Failed sign-ins and blocked actions"
            href="/admin/audit"
          />
        ) : null}
      </section>

      <section className="surface-card" aria-labelledby="edits-title">
        <h2 id="edits-title" className="border-b border-line px-5 py-4 text-h4 text-primary">
          Recent changes
        </h2>
        {lastEdits.length ? (
          <ul className="divide-y divide-line">
            {lastEdits.map((a) => (
              <li key={a.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                <p className="min-w-0 flex-1 truncate font-semibold">{describe(a.action, a.entity)}</p>
                <p className="shrink-0 text-muted">
                  {a.actor?.name || a.actor?.email || "System"} · {when(a.at)}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={FileText}
            title="No changes yet"
            text="Changes to pages, services, photos and settings appear here."
          />
        )}
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-6">
          <Skeleton className="h-10 w-72" />
          <div className="grid gap-4 sm:grid-cols-4">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
        </div>
      }
    >
      <Dashboard />
    </Suspense>
  );
}
