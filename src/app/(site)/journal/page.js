import { InsightsPage } from "@/components/content/InsightsPage";

export const metadata = {
  title: "Beauty Journal: Skincare, Bridal and Hair Tips",
  description:
    "Simple skincare routines, bridal beauty timelines, hair and nail care tips from the AVNI team.",
  alternates: { canonical: "/journal" },
};

export default function Journal() {
  return <InsightsPage page={1} />;
}
