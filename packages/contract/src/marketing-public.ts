// A contact the client did not call public never goes out (LEDGER
// 5dq): the public ones are what they answered on the `public...`
// lines; any other phone, e-mail or postal address in an output is
// refused, naming its kind and never its value. With no confirmed
// chat nothing is known to be public, so the door is shut.
import { marketingTextReadings } from "./marketing-public-text";

const EMAIL = new RegExp("[\\p{L}\\p{M}\\p{N}._%+-]+@[\\p{L}\\p{M}\\p{N}-]+"
  // the last label is a word: "three@0.149.0" is a version
  + "(?:\\.[\\p{L}\\p{M}\\p{N}-]+)*\\.\\p{L}[\\p{L}\\p{M}\\p{N}-]+", "gu");
// A UAE number, or any written with its country code; the digits may be
// parted by spaces, dots, brackets, hyphens or slashes, and by commas or
// underscores between groups.
const D = "(?:[ ().\\/-]*|[_,](?=\\d{3}))\\d";
// A UAE shape may be stuck to a word ("Tel.050..."), never to a token
// that holds digits, which is code or an id, nor after a "+" or a bare
// decimal point (".0521327014").
const UAE = "(?<!\\d[A-Za-z]*\\.?|[\\w)\\]]\\+"
  + "|(?:^|[^A-Za-z\\u0600-\\u06ff])\\.)"
  + "(?:971(?:" + D + "){8,9}"
  + "|0(?!\\.)[ ().-]*(?:5(?:" + D + "){8}|[234679](?:" + D + "){7})"
  + "|800[ -]?\\d{4,7}|600[ -]?(?:\\d{6}|\\d{2}[ -]\\d{4})"
  // a mobile written without its 0, in its three groups
  + "|5[024568][ -]\\d{3}[ -]\\d{4})";
// Another country's code stands apart and follows its "+" at once: code
// writes "t+1831565813". With "00" it is longer than an order number.
const ABROAD = "(?<![\\w)\\]])(?:\\+\\(?[1-9](?:" + D + "){7,14}"
  + "|00[ (]*[1-9](?:" + D + "){9,14})";
const PHONE = new RegExp(`(?:${ABROAD}|${UAE})(?!\\d)`, "g");
// ids, digests and dates are digits that are no phone
const CODED = new RegExp("\\b[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\\b"
  + "|\\b(?=\\d*[a-f])[0-9a-f]{16,}\\b", "gi");
const DATE = new RegExp("(?<!\\d)(?:\\d{1,2}([./-])"
  + "\\d{1,2}\\1(?:19|20)\\d\\d|(?:19|20)\\d\\d-\\d\\d-\\d\\d)(?!\\d)", "g");
// picture and style names such as logo@2x.png are no address
const FILE = /\.(png|jpe?g|webp|svg|avif|gif|css|js)$/i;
// drawing data is digits that are no phone
const DRAWN = /\s(d|points|viewBox|values)=(?:"[^"]*"|'[^']*')/g;

/** A phone as its digits, country code first; null for a decimal. */
function phone(run: string): string | null {
  if (/^\d+\.\d+$/.test(run.trim())) return null;
  const d = run.replace(/\D/g, "").replace(/^00/, "");
  // the 0 of "+971 (0)50" is not dialled
  const local = /^5/.test(run) ? `971${d}` : d;
  return local.replace(/^9710/, "971").replace(/^0/, "971");
}

// A UAE postal address has no one shape: these are its numbered
// parts, in English and Arabic.
// a naming word, then perhaps "no.", then the number
const numbered = (words: string, tail = "") => new RegExp(`(?:${words})`
  // something stands between word and number: "flat1" is code
  + `(?:\\s*(?:no|number|رقم))?[\\s.:#-]+(\\d+)${tail}`, "gi");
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
  // "12 Al Wasl Road": a number, then a named road
  ["street", new RegExp("\\b(\\d+),?\\s+(?:[A-Z][\\p{L}'-]*\\s+){1,4}"
    + "(?:Road|Rd|Street|St)\\b", "gu")],
  ["street", new RegExp("\\b(\\d+),?\\s+(?:al|sheikh)\\s+"
    + "(?:[\\p{L}'-]+\\s+){0,3}?(?:road|rd|street)\\b", "giu")],
  // "١٢ شارع الوصل": the number first
  ["street", /(\d+)\s*[،,]?\s*شارع\s+\p{L}/gu],
  ["building", numbered("\\b(?:building|bldg)|مبنى|بناية")],
  ["makani", /(?:\bmakani|مكاني)\D{0,8}(\d{5}\s?\d{5})/gi],
];

type Contact = { way: string;
  kind: "phone number" | "e-mail address" | "postal address" };

/** Every phone, e-mail and numbered address part, one spelling each. */
export function marketingContactsIn(text: string): Contact[] {
  return marketingTextReadings(text.replace(DRAWN, " ")
    .replace(CODED, " ")).flatMap(read);
}

function read(whole: string): Contact[] {
  const t = whole.replace(DATE, " ");
  const mails = (t.match(EMAIL) ?? []).filter((e) => !FILE.test(e));
  const phones = (t.replace(EMAIL, " ").match(PHONE) ?? []).map(phone)
    .filter((n): n is string => n !== null);
  const places = PLACES.flatMap(([part, re]) =>
    [...t.matchAll(re)].map((m) => `${part} ${m[1]!.replace(/\s/g, "")}`));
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
    Object.entries(c.floor ?? {}).filter(([f]) => f.startsWith("public"))
      .map(([, v]) => v.value));
}

/** The answers of the confirmed chats on the lines not called public:
 * a contact in them is filed as private. */
export function marketingPrivateAnswers(chats: { status: string;
  floor: Record<string, { value: string }> }[]): string[] {
  return chats.filter((c) => c.status !== "open").flatMap((c) =>
    Object.entries(c.floor ?? {}).filter(([f]) => !f.startsWith("public"))
      .map(([, v]) => v.value));
}

/** What the client called public, carrying what they filed as private. */
export type MarketingAllowed = string[] & { known?: readonly string[] };

// spaces and marks dropped: a number is its digits wherever it sits
const squashed = (s: string) => s.toLowerCase()
  .replace(/[^\p{L}\p{N}@]+/gu, "");

/** The first known private contact anywhere in these texts, code too;
 * each text is decoded once, however many are known. */
function firstHeld(texts: string[], secret: Contact[]): Contact | undefined {
  if (!secret.length) return undefined;
  // a UAE number with or without its country code and 0
  const wants = secret.map((c) => ({ c, want: squashed(
    c.kind === "phone number" ? c.way.replace(/^971/, "") : c.way) }));
  for (const text of texts) {
    const seen = marketingTextReadings(text).map(squashed);
    const hit = wants.find((w) => seen.some((t) => t.includes(w.want)));
    if (hit) return hit.c;
  }
  return undefined;
}

/** Why this may not go out; null when it may. `read` is what a person
 * reads: any contact not called public is refused in it. `code` is
 * scripts and styles: only a contact filed as private is refused there
 * (two checks, so shipped code is not read for look-alikes). */
export function marketingContactRefusal(read: string[],
  allowed: MarketingAllowed, code: string[] = []): string | null {
  const ok = new Set(marketingContactsIn(allowed.join("\n"))
    .map((c) => c.way));
  const secret = marketingContactsIn((allowed.known ?? []).join("\n"))
    .filter((c) => !ok.has(c.way));
  const bad = firstHeld([...read, ...code], secret)
    ?? read.flatMap(marketingContactsIn).find((c) => !ok.has(c.way));
  return bad ? `not published: it holds ${bad.kind.startsWith("e")
    ? "an" : "a"} ${bad.kind} the client did `
    + "not call public" : null;
}
