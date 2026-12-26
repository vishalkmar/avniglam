import {
  CircleHelp,
  FileText,
  FolderTree,
  GalleryHorizontalEnd,
  Images,
  LayoutDashboard,
  ListTree,
  MousePointerClick,
  Palette,
  Quote,
  ScrollText,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Type,
  Users,
} from "lucide-react";

/**
 * Admin navigation (docs/cms/03-Design.md §1). `resource` ties each item to the role matrix (items a role
 * cannot read are hidden). Only areas that serve this website are listed: booking happens on WhatsApp
 * and no email is sent, so the journal, emails and enquiry inbox are not here.
 */
export const NAV_GROUPS = [
  {
    label: "Overview",
    items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard, resource: "dashboard", exact: true }],
  },
  {
    label: "Website",
    items: [
      { href: "/admin/editor", label: "Visual editor", icon: MousePointerClick, resource: "pages" },
      { href: "/admin/pages", label: "Pages", icon: FileText, resource: "pages" },
      { href: "/admin/chrome", label: "Header & footer", icon: ListTree, resource: "siteSettings" },
      { href: "/admin/site-texts", label: "Site texts", icon: Type, resource: "siteSettings" },
      { href: "/admin/theme", label: "Theme & colours", icon: Palette, resource: "theme" },
      { href: "/admin/faqs", label: "FAQ", icon: CircleHelp, resource: "pages" },
      { href: "/admin/testimonials", label: "Reviews", icon: Quote, resource: "pages" },
    ],
  },
  {
    label: "Catalogue",
    items: [
      { href: "/admin/services", label: "Services", icon: Sparkles, resource: "services" },
      { href: "/admin/categories", label: "Categories", icon: FolderTree, resource: "categories" },
    ],
  },
  {
    label: "Media",
    items: [
      { href: "/admin/media", label: "Photo library", icon: Images, resource: "media" },
      { href: "/admin/gallery", label: "Gallery", icon: GalleryHorizontalEnd, resource: "media" },
    ],
  },
  {
    label: "Settings",
    items: [
      { href: "/admin/settings", label: "Business & site settings", icon: Settings, resource: "siteSettings" },
      { href: "/admin/redirects", label: "SEO redirects", icon: Search, resource: "seo" },
      { href: "/admin/users", label: "Users", icon: Users, resource: "users" },
      { href: "/admin/security", label: "My security", icon: ShieldCheck, resource: null },
      { href: "/admin/audit", label: "Activity log", icon: ScrollText, resource: "audit" },
      { href: "/admin/trash", label: "Trash", icon: Trash2, resource: "dashboard" },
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
  testimonials: "Reviews",
  audit: "Activity log",
  enquiries: "Bookings",
  emails: "Emails",
};
