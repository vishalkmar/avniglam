import {
  CircleHelp,
  FileText,
  FolderTree,
  GalleryHorizontalEnd,
  Images,
  Inbox,
  LayoutDashboard,
  ListTree,
  Mail,
  Newspaper,
  Palette,
  Quote,
  ScrollText,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";

/**
 * Admin navigation. `resource` ties each item to the role matrix (items a role cannot read are hidden).
 * `phase` marks sections that are not built yet: shown greyed out with "Soon", never as a dead link.
 */
export const NAV_GROUPS = [
  {
    label: "Overview",
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard, resource: "dashboard", exact: true },
    ],
  },
  {
    label: "Content",
    items: [
      { href: "/admin/pages", label: "Pages", icon: FileText, resource: "pages" },
      { href: "/admin/services", label: "Services", icon: Sparkles, resource: "services" },
      { href: "/admin/categories", label: "Categories", icon: FolderTree, resource: "categories" },
      { href: "/admin/insights", label: "Journal", icon: Newspaper, resource: "insights" },
      { href: "/admin/media", label: "Media", icon: Images, resource: "media" },
      { href: "/admin/gallery", label: "Gallery", icon: GalleryHorizontalEnd, resource: "media" },
      { href: "/admin/faqs", label: "FAQ", icon: CircleHelp, resource: "pages" },
      { href: "/admin/testimonials", label: "Testimonials", icon: Quote, resource: "pages" },
    ],
  },
  {
    label: "Bookings",
    items: [{ href: "/admin/enquiries", label: "Bookings & enquiries", icon: Inbox, resource: "enquiries" }],
  },
  {
    label: "Website",
    items: [
      { href: "/admin/menus", label: "Menus", icon: ListTree, resource: "menus" },
      { href: "/admin/theme", label: "Theme", icon: Palette, resource: "theme" },
      { href: "/admin/settings", label: "Settings", icon: Settings, resource: "siteSettings" },
      { href: "/admin/redirects", label: "Redirects", icon: Search, resource: "seo" },
      { href: "/admin/emails", label: "Emails", icon: Mail, resource: "siteSettings" },
    ],
  },
  {
    label: "Administration",
    items: [
      { href: "/admin/users", label: "Users", icon: Users, resource: "users" },
      { href: "/admin/audit", label: "Audit log", icon: ScrollText, resource: "audit" },
      { href: "/admin/trash", label: "Trash", icon: Trash2, resource: "dashboard" },
      { href: "/admin/security", label: "My security", icon: ShieldCheck, resource: null },
    ],
  },
];

/** Breadcrumb labels for path segments that are not nav items. */
export const SEGMENT_LABELS = {
  admin: "Dashboard",
  new: "New",
  edit: "Edit",
  security: "My security",
  forbidden: "No access",
  components: "Components",
  faqs: "FAQ",
  insights: "Journal",
  enquiries: "Bookings",
};
