import { templateMetadata, TemplatePage } from "@/components/site/ManagedPage";

/** Local, high-intent wording; areas and city come from Business details. */
const DEFAULTS = ({ city, where }) => ({
  title: `Beauty Services at Home in ${city || "your area"} & Prices`,
  description: `Facials, waxing, threading, hair, nails, makeup and bridal packages at home in ${where}. See starting prices and book.`,
  alternates: { canonical: "/services" },
});

export async function generateMetadata() {
  return templateMetadata("services", DEFAULTS);
}

/** Drawn from the template page "services" (Admin > Pages > Templates). */
export default function Page() {
  return <TemplatePage name="services" />;
}
