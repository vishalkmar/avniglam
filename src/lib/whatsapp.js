/**
 * WhatsApp click-to-chat links with a prefilled message. Pure: used on server and client.
 * Only digits from the admin's number are used, and the text is URL-encoded.
 */
export function whatsappHref(number, text = "") {
  const digits = String(number ?? "").replace(/\D/g, "");
  if (!digits) return "";
  const q = text ? `?text=${encodeURIComponent(text.slice(0, 1200))}` : "";
  return `https://wa.me/${digits}${q}`;
}

/** Message for a service enquiry, e.g. from a service card or detail page. */
export function serviceMessage(serviceName, brand = "Avni Glam") {
  return serviceName
    ? `Hi ${brand}, I would like to book ${serviceName} at home. Please share available slots.`
    : `Hi ${brand}, I would like to book a beauty service at home.`;
}
