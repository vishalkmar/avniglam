import { templateMetadata, TemplatePage } from "@/components/site/ManagedPage";

/** Local, high-intent wording; areas and city come from Business details. */
const DEFAULTS = ({ city }) => ({
  title: `Beauty Services at Home FAQs${city ? ` in ${city}` : ""}`,
  description: `Answers about booking an at-home beauty service${city ? ` in ${city}` : ""}: prices, timings, areas, hygiene, products, payments and bridal packages at Avni Glam.`,
  alternates: { canonical: "/faq" },
});

export async function generateMetadata() {
  return templateMetadata("faq", DEFAULTS);
}

/** Drawn from the template page "faq" (Admin > Pages > Templates). */
export default function Page() {
  return <TemplatePage name="faq" />;
}
