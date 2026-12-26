import { templateMetadata, TemplatePage } from "@/components/site/ManagedPage";

const DEFAULTS = {
  title: "Frequently Asked Questions",
  description: "Answers about booking, at-home visits, hygiene, products, payments and bridal packages at Avni Glam.",
  alternates: { canonical: "/faq" },
};

export async function generateMetadata() {
  return templateMetadata("faq", DEFAULTS);
}

/** Drawn from the template page "faq" (Admin > Pages > Templates). */
export default function Page() {
  return <TemplatePage name="faq" />;
}
