import { templateMetadata, TemplatePage } from "@/components/site/ManagedPage";

const DEFAULTS = {
  title: "All Beauty Services at Home",
  description:
    "Explore facials, makeup, hair, waxing, threading, nails, massage and bridal packages, all done at your home. Search, filter by category and book in a minute.",
  alternates: { canonical: "/services" },
};

export async function generateMetadata() {
  return templateMetadata("services", DEFAULTS);
}

/** Drawn from the template page "services" (Admin > Pages > Templates). */
export default function Page() {
  return <TemplatePage name="services" />;
}
