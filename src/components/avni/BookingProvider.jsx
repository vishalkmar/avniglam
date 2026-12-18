"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, useState } from "react";

import { Dialog } from "@/components/ui/Dialog";

const BookingForm = dynamic(() => import("./BookingForm").then((m) => m.BookingForm), {
  ssr: false,
  loading: () => (
    <div className="flex flex-col gap-3" aria-hidden="true">
      <div className="skeleton h-10 w-2/3" />
      <div className="skeleton h-12" />
      <div className="skeleton h-12" />
      <div className="skeleton h-24" />
    </div>
  ),
});

const BookingContext = createContext({ open: () => {} });

/**
 * One booking dialog for the whole site. Any "Book" button calls open({ slug, name }) and the form
 * opens with that service already chosen. The form code downloads only when first opened.
 */
export function BookingProvider({ whatsapp = "", bookingNote = "", children }) {
  const [state, setState] = useState({ open: false, preset: [], key: 0 });
  // Close the dialog when the page changes (e.g. after a successful booking lands on the thank-you page).
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    if (state.open) setState((s) => ({ ...s, open: false }));
  }
  const open = useCallback(
    (service) => setState((s) => ({ open: true, preset: service ? [service] : [], key: s.key + 1 })),
    [],
  );
  const value = useMemo(() => ({ open }), [open]);
  const title = state.preset[0] ? `Book ${state.preset[0].name}` : "Book a service";
  return (
    <BookingContext.Provider value={value}>
      {children}
      <Dialog
        open={state.open}
        onClose={() => setState((s) => ({ ...s, open: false }))}
        title={title}
        description="Share a few details. We will call you to confirm the time and price."
        size="lg"
      >
        {state.open ? (
          <BookingForm key={state.key} preset={state.preset} whatsapp={whatsapp} bookingNote={bookingNote} />
        ) : null}
      </Dialog>
    </BookingContext.Provider>
  );
}

export const useBooking = () => useContext(BookingContext);
