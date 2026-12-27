import { templateMetadata, TemplatePage } from "@/components/site/ManagedPage";

/** Local, high-intent wording; areas and city come from Business details. */
const DEFAULTS = ({ city, where }) => ({
  title: `Contact & Book a Beautician at Home in ${city || "your area"}`,
  description: `Call or WhatsApp Avni Glam to book facials, waxing, makeup or bridal beauty at home in ${where}.`,
  alternates: { canonical: "/contact" },
});

export async function generateMetadata() {
  return templateMetadata("contact", DEFAULTS);
}

/** Drawn from the template page "contact" (Admin > Pages > Templates). */
export default function Page() {
  return <TemplatePage name="contact" />;
}
