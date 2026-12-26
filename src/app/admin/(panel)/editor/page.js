import { redirect } from "next/navigation";

import { requirePermissionPage } from "@/lib/auth/guard";
import { db } from "@/lib/db";

export const metadata = { title: "Visual editor" };

/** /admin/editor — opens the home page in the visual editor. */
export default async function EditorIndex() {
  await requirePermissionPage("read", "pages", "/admin/editor");
  const home = await db.page.findFirst({ where: { slug: "home", deletedAt: null }, select: { id: true } });
  redirect(home ? `/admin/editor/${home.id}` : "/admin/pages");
}
