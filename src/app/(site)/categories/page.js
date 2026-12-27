import { templateMetadata, TemplatePage } from "@/components/site/ManagedPage";

/** Local, high-intent wording; areas and city come from Business details. */
const DEFAULTS = ({ city, where }) => ({
  title: `Beauty Service Categories at Home in ${city || "your area"}`,
  description: `Face and skin, makeup, hair, waxing, nails and bridal packages: every beauty category, done at your home in ${where}.`,
  alternates: { canonical: "/categories" },
});

export async function generateMetadata() {
  return templateMetadata("categories", DEFAULTS);
}

/** Drawn from the template page "categories" (Admin > Pages > Templates). */
export default function Page() {
  return <TemplatePage name="categories" />;
}
