/** Contact template: tiles and form fields the owner can show, hide and order. Pure, safe for the browser. */
export const CONTACT_TILES = ["phone", "whatsapp", "email", "hours", "address", "areas"];
export const CONTACT_TILE_LABELS = { phone: "Phone", whatsapp: "WhatsApp", email: "Email", hours: "Hours", address: "Address", areas: "Areas we visit" };
export const FORM_FIELD_KEYS = ["name", "service", "date", "area", "message"];
export const FORM_FIELD_LABELS = { name: "Name", service: "Service", date: "Preferred date", area: "Area", message: "Message" };
export const FORM_FIELDS_DEFAULT = [
  { key: "name", show: true, required: true },
  { key: "service", show: true, required: false },
  { key: "date", show: true, required: false },
  { key: "area", show: true, required: false },
  { key: "message", show: true, required: false },
];
