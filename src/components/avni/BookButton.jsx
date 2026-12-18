"use client";

import { CalendarHeart } from "lucide-react";

import { Button } from "@/components/ui/Button";

import { useBooking } from "./BookingProvider";

/** Opens the site-wide booking dialog with this service preselected. */
export function BookButton({ service, children = "Book now", variant = "primary", size = "md", className, icon = true }) {
  const { open } = useBooking();
  return (
    <Button
      variant={variant}
      size={size}
      className={className}
      onClick={() => open(service ? { slug: service.slug, name: service.name } : null)}
      aria-label={service ? `Book ${service.name}` : undefined}
    >
      {icon ? <CalendarHeart aria-hidden="true" /> : null}
      {children}
    </Button>
  );
}
