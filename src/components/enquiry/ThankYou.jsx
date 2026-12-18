"use client";

import { Check, Phone } from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import { useSearchParams } from "next/navigation";

import { WhatsAppIcon } from "@/components/site/icons";
import { Button } from "@/components/ui/Button";

const NEXT = {
  booking: [
    "Your request is with the AVNI team.",
    "We call or WhatsApp you to confirm the beautician, time and final price.",
    "On the day, your beautician arrives with everything needed. Your booking is confirmed only after our call.",
  ],
  callback: [
    "We will call you back shortly during our working hours.",
    "Keep your preferred date and service in mind so we can plan quickly.",
  ],
  contact: ["Your message is with the AVNI team.", "We reply by phone, WhatsApp or email soon."],
};
const TITLE = { booking: "booking request", callback: "call-back request", contact: "message" };

/** Confirmation state after any public form. Type and reference come from the URL. */
export function ThankYouBody({ phone, phoneHref, whatsappHref }) {
  const params = useSearchParams();
  const type = NEXT[params.get("type")] ? params.get("type") : "contact";
  const ref = /^AV-[A-Z0-9]{6}$/.test(params.get("ref") ?? "") ? params.get("ref") : null;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex max-w-2xl flex-col items-center gap-6 text-center">
        <motion.span
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          className="inline-flex size-20 items-center justify-center rounded-full bg-primary text-primary-ink shadow-primary"
        >
          <Check aria-hidden="true" className="size-9" strokeWidth={1.8} />
        </motion.span>
        <h1 className="text-display">
          Thank you. We have your <em className="font-accent">{TITLE[type]}</em>.
        </h1>
        {ref ? (
          <p className="text-lead">
            Your reference is <strong className="font-medium text-primary tabular-nums">{ref}</strong>.
            Mention it if you call us.
          </p>
        ) : null}
        <ol className="mt-2 flex w-full flex-col gap-3 text-left">
          {NEXT[type].map((step, i) => (
            <li
              key={step}
              className="flex gap-4 rounded-card bg-card p-5 shadow-[0_0_0_1px_var(--hairline),var(--sh-xs)]"
            >
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-blush font-display text-primary">
                {i + 1}
              </span>
              <span className="pt-1 text-[0.97rem]">{step}</span>
            </li>
          ))}
        </ol>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Button href="/services">Explore more services</Button>
          {whatsappHref ? (
            <Button href={whatsappHref} external variant="outline">
              <WhatsAppIcon className="size-5" /> WhatsApp us
            </Button>
          ) : null}
          {phone ? (
            <Button href={phoneHref} variant="ghost">
              <Phone aria-hidden="true" /> {phone}
            </Button>
          ) : null}
        </div>
      </div>
    </MotionConfig>
  );
}
