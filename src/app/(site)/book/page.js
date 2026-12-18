import { CalendarCheck, Clock, MapPin, PhoneCall } from "lucide-react";
import { Suspense } from "react";

import { AnyImage } from "@/components/avni/AnyImage";
import { BookingForm } from "@/components/avni/BookingForm";
import { PageBanner } from "@/components/avni/PageBanner";
import { WhatsAppIcon } from "@/components/site/icons";
import { Button } from "@/components/ui/Button";
import { getServiceOptions } from "@/lib/catalogue/data";
import { getSiteChrome } from "@/lib/site-chrome";
import { STOCK } from "@/lib/stockImages";

import { PresetFromUrl } from "./PresetFromUrl";

export const metadata = {
  title: "Book a Beauty Service at Home",
  description: "Send a booking request for any AVNI beauty service at home. Choose services, date, time and address; we call to confirm.",
  alternates: { canonical: "/book" },
};

const STEPS = [
  { Icon: CalendarCheck, title: "Send your request", text: "Choose services, a date and a time that suit you." },
  { Icon: PhoneCall, title: "We call to confirm", text: "We confirm the beautician, timing and final price." },
  { Icon: MapPin, title: "We come to you", text: "Your beautician arrives with everything needed." },
];

/** /book — the full booking enquiry form. ?service=<slug> preselects a service. */
export default async function BookPage() {
  const [chrome, options] = await Promise.all([getSiteChrome(), getServiceOptions()]);
  const { contact, business } = chrome;
  return (
    <>
      <PageBanner
        compact
        crumbs={[{ label: "Book a service" }]}
        eyebrow="Booking request"
        title="Book a beauty service *at home*"
        intro="Tell us what you would like and when. It takes about a minute, and nothing is charged online."
      />
      <section className="section-y bg-bg">
        <div className="container-site grid gap-12 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="rounded-card bg-card p-6 shadow-[0_0_0_1px_var(--hairline),var(--sh-md)] md:p-10">
            <Suspense fallback={<BookingForm whatsapp={contact.whatsapp} bookingNote={business.bookingNote} />}>
              <PresetFromUrl options={options} whatsapp={contact.whatsapp} bookingNote={business.bookingNote} />
            </Suspense>
          </div>
          <aside className="flex flex-col gap-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-card shadow-md">
              <AnyImage stock={STOCK.makeupGlam} sizes="(max-width: 1024px) 100vw, 30vw" />
            </div>
            <ol className="flex flex-col gap-5">
              {STEPS.map(({ Icon, title, text }, i) => (
                <li key={title} className="flex gap-4">
                  <span className="relative inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-blush text-primary">
                    <Icon aria-hidden="true" className="size-5" strokeWidth={1.4} />
                    <span className="absolute -top-1 -right-1 inline-flex size-5 items-center justify-center rounded-full bg-primary text-[0.68rem] text-primary-ink">
                      {i + 1}
                    </span>
                  </span>
                  <span>
                    <span className="block font-display text-[1.3rem] font-semibold text-primary">{title}</span>
                    <span className="text-[0.92rem] text-muted">{text}</span>
                  </span>
                </li>
              ))}
            </ol>
            <div className="flex flex-col gap-3 rounded-card bg-surface p-6">
              <p className="font-display text-[1.35rem] text-primary">Prefer to talk?</p>
              {business.hours ? (
                <p className="inline-flex items-center gap-2 text-[0.9rem] text-muted">
                  <Clock aria-hidden="true" className="size-4" /> {business.hours}
                </p>
              ) : null}
              {contact.whatsappHref ? (
                <Button href={contact.whatsappHref} external variant="outline">
                  <WhatsAppIcon className="size-5" /> WhatsApp us
                </Button>
              ) : null}
              {contact.phone ? (
                <Button href={contact.phoneHref} variant="ghost">
                  <PhoneCall aria-hidden="true" /> {contact.phone}
                </Button>
              ) : null}
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
