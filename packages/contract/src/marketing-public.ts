// A contact the client did not call public never goes out (LEDGER
// 5dq): the public ones are what they answered on the `public...`
// lines; any other phone, e-mail or postal address in an output is
// refused, naming its kind and never its value. With no confirmed
// chat nothing is known to be public, so the door is shut.

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+/g;
const PHONE = /(\+|\b00)?\d[\d ().-]{6,}\d/g;
// picture and style names such as logo@2x.png are no address
const FILE = /\.(png|jpe?g|webp|svg|avif|gif|css|js)$/i;
// drawing data is digits that are no phone
const DRAWN = /\s(d|points|viewBox)="[^"]*"/g;

const latin = (s: string) => s.replace(/[\u0660-\u0669\u06f0-\u06f9]/g,
  (d) => String(d.charCodeAt(0) & 0xf));

/** A UAE phone as 971..., or null when the run is no phone. */
function phone(run: string): string | null {
  if (/^\d+\.\d+$/.test(run.trim())) return null;
  const d = run.replace(/\D/g, "").replace(/^00/, "");
  const n = /^0\d{8,9}$/.test(d) ? `971${d.slice(1)}` : d;
  return /^971\d{7,9}$/.test(n) ? n : null;
}

// A UAE postal address has no one shape: these are its numbered
// parts, in English and Arabic.
// a naming word, then perhaps "no.", then the number
const numbered = (words: string, tail = "") => new RegExp(`(?:${words})`
  + `\\s*(?:no\\.?|number|رقم|#)?\\s*(\\d+)${tail}`, "gi");
const NOT_RATIO = "(?![\\d/%])";
const PLACES: [string, RegExp][] = [
  ["box", new RegExp("(?:\\bp\\.?\\s?o\\.?\\s?box|ص\\.?\\s?ب\\.?"
    + "|صندوق (?:ال)?بريد)\\D{0,4}(\\d+)", "gi")],
  ["villa", numbered("\\bvilla|فيلا")],
  ["flat", numbered("\\b(?:flat|apartment|apt\\.?)|شقة")],
  // "Office 365" is a product
  ["office", numbered("\\b(?:office|suite)|مكتب", `(?<!365)${NOT_RATIO}`)],
  ["shop", numbered("\\b(?:shop|unit|warehouse)|محل|مستودع|وحدة",
    NOT_RATIO)],
  ["street", numbered("\\bstreet|\\bst\\.|شارع")],
  ["street", /\b(\d+)\s?(?:st|nd|rd|th)\s+street\b/gi],
];

type Contact = { way: string;
  kind: "phone number" | "e-mail address" | "postal address" };

/** Every phone, e-mail and numbered address part, one spelling each. */
export function marketingContactsIn(text: string): Contact[] {
  const t = latin(text.replace(DRAWN, " "));
  const mails = (t.match(EMAIL) ?? []).filter((e) => !FILE.test(e));
  const phones = (t.replace(EMAIL, " ").match(PHONE) ?? []).map(phone)
    .filter((n): n is string => n !== null);
  const places = PLACES.flatMap(([part, re]) =>
    [...t.matchAll(re)].map((m) => `${part} ${m[1]}`));
  return [...mails.map((e) => ({ kind: "e-mail address" as const,
    way: e.toLowerCase() })),
  ...phones.map((way) => ({ kind: "phone number" as const, way })),
  ...places.map((way) => ({ kind: "postal address" as const, way }))];
}

/** The answers the client called public, of the chats they confirmed;
 * none when they confirmed none. */
export function marketingPublicAnswers(chats: { status: string;
  floor: Record<string, { value: string }> }[]): string[] {
  return chats.filter((c) => c.status !== "open").flatMap((c) =>
    Object.entries(c.floor).filter(([f]) => f.startsWith("public"))
      .map(([, v]) => v.value));
}

/** Why these words may not go out; null when they may. */
export function marketingContactRefusal(texts: string[],
  allowed: string[]): string | null {
  const ok = new Set(marketingContactsIn(allowed.join("\n"))
    .map((c) => c.way));
  const bad = texts.flatMap(marketingContactsIn)
    .find((c) => !ok.has(c.way));
  return bad ? `not published: it holds a ${bad.kind} the client did `
    + "not call public" : null;
}
