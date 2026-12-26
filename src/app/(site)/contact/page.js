import { Clock, House, Mail, MapPin, Phone } from "lucide-react";
import { Suspense } from "react";

import { PageBanner } from "@/components/avni/PageBanner";
import { ContactForm, ContactFormWithTopic } from "@/components/enquiry/ContactForm";
import { MapEmbed } from "@/components/enquiry/MapEmbed";
import { WhatsAppIcon } from "@/components/site/icons";
import { Button } from "@/components/ui/Button";
import { getSiteChrome } from "@/lib/site-chrome";
import { getSitePhotos } from "@/lib/site-photos";
import { getT } from "@/lib/texts/server";

export const metadata = {
  title: "Contact Us and Book",
  description: "Book an at-home beauty service, or ask a question. Call or WhatsApp Avni Glam for facials, makeup, hair, waxing and bridal packages.",
  alternates: { canonical: "/contact" },
};

function Tile({ icon: Icon, title, children }) {
  return (
    <li className="flex gap-4 rounded-card bg-card p-5 shadow-[0_0_0_1px_var(--hairline),var(--sh-xs)]">
      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-blush text-primary">
        <Icon aria-hidden="true" className="size-5" strokeWidth={1.5} />
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="text-[0.7rem] font-medium tracking-[0.24em] text-muted uppercase">{title}</h2>
        <div className="text-[0.98rem] break-words text-ink">{children}</div>
      </div>
    </li>
  );
}

/** /contact — contact details, WhatsApp, the address with a map, and one enquiry form that opens WhatsApp. */
export default async function ContactPage() {
  const [{ business, contact }, photos, t] = await Promise.all([getSiteChrome(), getSitePhotos(), getT()]);
  const a = business.address;
  const address = [a.line1, a.line2, [a.city, a.pin].filter(Boolean).join(" "), a.state !== a.city ? a.state : ""]
    .filter(Boolean)
    .join(", ");
  const query = encodeURIComponent(address);
  const showMap = Boolean(business.mapUrl || a.line1);
  return (
    <>
      <PageBanner
        crumbs={[{ label: "Contact" }]}
        eyebrow={t("contact.eyebrow")}
        title={t("contact.title", { brand: business.name })}
        intro={t("contact.intro")}
        image={photos.contactBanner}
      >
        <div className="flex flex-wrap gap-3">
          {contact.whatsappHref ? (
            <Button href={contact.whatsappHref} external size="lg">
              <WhatsAppIcon className="size-5" /> {t("contact.whatsappButton")}
            </Button>
          ) : null}
          {contact.phone ? (
            <Button href={contact.phoneHref} variant="outline" size="lg">
              <Phone aria-hidden="true" /> {t("contact.callButton", { phone: contact.phone })}
            </Button>
          ) : null}
        </div>
      </PageBanner>

      <section className="section-y bg-bg">
        <div className="container-site grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-14">
          <div className="flex flex-col gap-6">
            <ul className="flex flex-col gap-3">
              {contact.phone ? (
                <Tile icon={Phone} title={t("contact.phone")}>
                  <a href={contact.phoneHref} className="hover:text-primary">
                    {contact.phone}
                  </a>
                </Tile>
              ) : null}
              {contact.whatsappHref ? (
                <Tile icon={WhatsAppIcon} title={t("contact.whatsapp")}>
                  <a href={contact.whatsappHref} target="_blank" rel="noopener noreferrer" className="hover:text-primary">
                    {t("contact.chat")}
                  </a>
                </Tile>
              ) : null}
              {contact.email ? (
                <Tile icon={Mail} title={t("contact.email")}>
                  <a href={`mailto:${contact.email}`} className="hover:text-primary">
                    {contact.email}
                  </a>
                </Tile>
              ) : null}
              {business.hours ? (
                <Tile icon={Clock} title={t("contact.hours")}>
                  {business.hours}
                </Tile>
              ) : null}
              {address ? (
                <Tile icon={MapPin} title={t("contact.address")}>
                  {address}
                </Tile>
              ) : null}
              {business.serviceAreas ? (
                <Tile icon={House} title={t("contact.areas")}>
                  {business.serviceAreas}
                </Tile>
              ) : null}
            </ul>
            {showMap ? (
              <MapEmbed
                embedUrl={business.mapUrl || `https://www.google.com/maps?q=${query}&output=embed`}
                openUrl={`https://www.google.com/maps/dir/?api=1&destination=${query}`}
                address={address}
              />
            ) : null}
          </div>
          <div className="rounded-card bg-card p-6 shadow-[0_0_0_1px_var(--hairline),var(--sh-md)] md:p-10">
            <h2 className="mb-6 font-display text-[2rem] leading-tight text-primary">{t("contact.formTitle")}</h2>
            <Suspense fallback={<ContactForm whatsapp={contact.whatsapp} brand={business.name} />}>
              <ContactFormWithTopic whatsapp={contact.whatsapp} brand={business.name} />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}
