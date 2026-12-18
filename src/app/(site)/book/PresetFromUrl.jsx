"use client";

import { useSearchParams } from "next/navigation";

import { BookingForm } from "@/components/avni/BookingForm";

/** Reads ?service=<slug>[,<slug>] and opens the booking form with those services chosen. */
export function PresetFromUrl({ options, whatsapp, bookingNote }) {
  const params = useSearchParams();
  const wanted = (params.get("service") ?? "").split(",").filter(Boolean).slice(0, 8);
  const preset = wanted.map((slug) => options.find((o) => o.slug === slug)).filter(Boolean);
  return <BookingForm key={wanted.join(",")} preset={preset} whatsapp={whatsapp} bookingNote={bookingNote} />;
}
