import { templateMetadata, TemplatePage } from "@/components/site/ManagedPage";

const DEFAULTS = {
  title: "Beauty Categories",
  description:
    "Thirty beauty service categories in six groups: face and skin, makeup and draping, hair, waxing and body, hands, feet and nails, and bridal packages, all at home.",
  alternates: { canonical: "/categories" },
};

export async function generateMetadata() {
  return templateMetadata("categories", DEFAULTS);
}

/** Drawn from the template page "categories" (Admin > Pages > Templates). */
export default function Page() {
  return <TemplatePage name="categories" />;
}
