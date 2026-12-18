import { WhatsAppIcon } from "@/components/site/icons";
import { Button } from "@/components/ui/Button";

/** Opens WhatsApp (through /book) with a message that already names this service. */
export function BookButton({ service, children = "Book now", variant = "primary", size = "md", className, icon = true }) {
  return (
    <Button
      href={service ? `/book?service=${service.slug}` : "/book"}
      variant={variant}
      size={size}
      className={className}
      aria-label={service ? `Book ${service.name} on WhatsApp` : undefined}
    >
      {icon ? <WhatsAppIcon /> : null}
      {children}
    </Button>
  );
}
