/**
 * Messages between the visual editor (Admin > Visual editor) and the public page inside its iframe.
 * Both sides are the same origin. A message is accepted only when it comes from the expected window, from
 * this origin, carries the editor's channel name and the random nonce of this editing session, and has a
 * known type with the right payload shape. Pure: used by both sides and by the unit tests.
 */

export const CHANNEL = "avni-editor";

/** What the page (iframe) may send to the editor, and the payload checks. */
const FROM_PAGE = {
  ready: (p) => Number.isFinite(p.scrollY),
  select: (p) => Number.isInteger(p.sec) && p.sec >= 0 && p.sec < 100 && (p.field === null || /^[A-Za-z0-9_.]{1,60}$/.test(p.field)),
  chrome: (p) => p.part === "header" || p.part === "footer",
  item: (p) => (p.kind === "service" || p.kind === "category") && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug),
  scroll: (p) => Number.isFinite(p.scrollY),
  key: (p) => ["escape", "save", "undo", "redo"].includes(p.key), // shortcuts pressed while the page has focus
  // text typed straight into a heading on the page
  edit: (p) => Number.isInteger(p.sec) && p.sec >= 0 && p.sec < 100 && /^[A-Za-z0-9_.]{1,60}$/.test(p.field) && typeof p.text === "string" && p.text.length <= 2000,
  // the block toolbar on the page
  action: (p) => Number.isInteger(p.sec) && p.sec >= 0 && p.sec < 100 && ["up", "down", "duplicate", "hide", "delete", "add"].includes(p.action),
};

/** What the editor may send to the page. */
const FROM_EDITOR = {
  labels: (p) => p.labels && typeof p.labels === "object" && !Array.isArray(p.labels),
  highlight: (p) => p.sec === null || (Number.isInteger(p.sec) && p.sec >= 0 && p.sec < 100),
  patch: (p) => Number.isInteger(p.sec) && /^[A-Za-z0-9_.]{1,60}$/.test(p.field) && typeof p.text === "string" && p.text.length <= 2000,
  scrollTo: (p) => Number.isFinite(p.scrollY),
};

export const PAGE_TYPES = Object.keys(FROM_PAGE);
export const EDITOR_TYPES = Object.keys(FROM_EDITOR);

/** A fresh random nonce for one editing session (hex, 32 chars). */
export function makeNonce(cryptoImpl = globalThis.crypto) {
  const bytes = new Uint8Array(16);
  cryptoImpl.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function message(type, payload, nonce) {
  return { channel: CHANNEL, nonce, type, payload: payload ?? {} };
}

/**
 * The message in a MessageEvent if it is acceptable, else null.
 * expect: { origin, nonce, source, from: "page" | "editor" } — source is the window it must come from.
 */
export function readMessage(event, { origin, nonce, source, from }) {
  if (!event || event.origin !== origin) return null;
  if (source !== undefined && event.source !== source) return null;
  const m = event.data;
  if (!m || typeof m !== "object" || m.channel !== CHANNEL) return null;
  if (typeof nonce !== "string" || nonce.length < 16 || m.nonce !== nonce) return null;
  const table = from === "page" ? FROM_PAGE : from === "editor" ? FROM_EDITOR : null;
  if (!table || !Object.hasOwn(table, m.type)) return null;
  const p = m.payload;
  if (!p || typeof p !== "object") return null;
  try {
    return table[m.type](p) ? { type: m.type, payload: p } : null;
  } catch {
    return null;
  }
}

/** The nonce the editor put in the iframe address ("#edit=<nonce>"), or null. */
export function nonceFromHash(hash) {
  const m = /(?:^#|&)edit=([0-9a-f]{32})(?:&|$)/.exec(hash ?? "");
  return m ? m[1] : null;
}

/** A copy of obj with the value at a dotted path ("title", "slides.0.title") replaced. */
export function setPath(obj, path, value) {
  const [head, ...rest] = path.split(".");
  const put = (o, k, v) => (Array.isArray(o) ? Object.assign([...o], { [k]: v }) : { ...(o ?? {}), [k]: v });
  if (!rest.length) return put(obj, head, value);
  const inner = obj?.[head] ?? (/^\d+$/.test(rest[0]) ? [] : {});
  return put(obj, head, setPath(inner, rest.join("."), value));
}
