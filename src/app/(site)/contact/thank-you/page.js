import { Suspense } from "react";

import { ThankYouBody } from "@/components/enquiry/ThankYou";
import { Breadcrumb } from "@/components/site/Breadcrumb";
import { getSiteChrome } from "@/lib/site-chrome";

export const metadata = {
  title: "Thank you",
  robots: { index: false },
  alternates: { canonical: "/contact/thank-you" },
};

/** Confirmation page after a booking request, call-back request or message. */
export default async function ThankYouPage() {
  const { contact } = await getSiteChrome();
  return (
    <section className="bg-petal">
      <div className="container-site flex flex-col items-center gap-8 py-16 md:py-24">
        <Breadcrumb items={[{ label: "Thank you" }]} />
        <Suspense fallback={<h1 className="text-display">Thank you. We have your request.</h1>}>
          <ThankYouBody phone={contact.phone} phoneHref={contact.phoneHref} whatsappHref={contact.whatsappHref} />
        </Suspense>
      </div>
    </section>
  );
}
