import { notFound } from "next/navigation";

import { managedMetadata, ManagedPage } from "@/components/site/ManagedPage";

/**
 * Legal and policy pages /legal/privacy, /legal/terms, /legal/cookies,
 * /legal/cancellation. Each is the managed page "legal-<name>", edited in Admin > Pages.
 */
const LEGAL = ["privacy", "terms", "cancellation", "cookies"];

export const ensureStatic = "navigation";
export const instant = false;

export function generateStaticParams() {
  return LEGAL.map((page) => ({ page }));
}

export async function generateMetadata({ params }) {
  const { page } = await params;
  if (!LEGAL.includes(page)) return {};
  return managedMetadata(`legal-${page}`, `/legal/${page}`);
}

export default async function LegalPage({ params }) {
  const { page } = await params;
  if (!LEGAL.includes(page)) notFound();
  return <ManagedPage slug={`legal-${page}`} />;
}
