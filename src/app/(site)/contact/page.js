import { templateMetadata, TemplatePage } from "@/components/site/ManagedPage";

const DEFAULTS = {
  title: "Contact Us and Book",
  description: "Book an at-home beauty service, or ask a question. Call or WhatsApp Avni Glam for facials, makeup, hair, waxing and bridal packages.",
  alternates: { canonical: "/contact" },
};

export async function generateMetadata() {
  return templateMetadata("contact", DEFAULTS);
}

/** Drawn from the template page "contact" (Admin > Pages > Templates). */
export default function Page() {
  return <TemplatePage name="contact" />;
}
