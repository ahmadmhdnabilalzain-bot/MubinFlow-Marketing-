// A contact the client filed as private never goes out (LEDGER 5dq). The
// code compares only with the contacts it knows are private: those in
// the answers on lines not called public, and the sign-up e-mail and
// mobile. One written another way is found by meaning, by the seat that
// reads the piece before it goes out (marketingPrivateQuestion). No
// look-alike is refused.
import {
  type MarketingKnownContact, marketingKnownHeld,
} from "./marketing-public-known";
import { marketingTextReadings } from "./marketing-public-text";

// the last label is a word: "three@0.149.0" is a version
const EMAIL = new RegExp("[\\p{L}\\p{M}\\p{N}._%+-]+@[\\p{L}\\p{M}\\p{N}-]+"
  + "(?:\\.[\\p{L}\\p{M}\\p{N}-]+)*\\.\\p{L}[\\p{L}\\p{M}\\p{N}-]+", "gu");
// a UAE number, or any written with its country code
const D = "[ ().\\/_,-]*\\d";
const PHONE = new RegExp("(?<!\\d)(?:(?:\\+|00)[ (]*[1-9](?:" + D + "){7,14}"
  + "|971(?:" + D + "){8,9}"
  + "|0[ ().-]*(?:5(?:" + D + "){8}|[234679](?:" + D + "){7})"
  + "|800[ -]?\\d{4,7}|600[ -]?(?:\\d{6}|\\d{2}[ -]\\d{4})"
  + "|5[024568][ -]?\\d{3}[ -]?\\d{4})(?!\\d)", "g");
const DATE = new RegExp("(?<!\\d)(?:\\d{1,2}([./-])\\d{1,2}\\1(?:19|20)\\d\\d"
  + "|(?:19|20)\\d\\d-\\d\\d-\\d\\d)(?!\\d)", "g");

/** A phone as its digits, country code first. */
function phone(run: string): string {
  const d = run.replace(/\D/g, "").replace(/^00/, "");
  const local = /^5/.test(run) ? `971${d}` : d;
  // the 0 of "+971 (0)50" is not dialled
  return local.replace(/^9710/, "971").replace(/^0/, "971");
}

// A UAE postal address has no one shape: these are its numbered
// parts, in English and Arabic.
// a naming word, then perhaps "no.", then the number
const numbered = (words: string) => new RegExp(`(?:${words})`
  + `(?:\\s*(?:no|number|رقم))?[\\s.:#-]+(\\d+)`, "gi");
const PLACES: [string, RegExp][] = [
  ["box", new RegExp("(?:\\bp\\.?\\s?o\\.?\\s?box|ص\\.?\\s?ب\\.?"
    + "|صندوق (?:ال)?بريد)\\D{0,4}(\\d+)", "gi")],
  ["villa", numbered("\\bvilla|فيلا")],
  ["flat", numbered("\\b(?:flat|apartment|apt\\.?)|شقة")],
  ["office", numbered("\\b(?:office|suite)|مكتب")],
  ["shop", numbered("\\b(?:shop|unit|warehouse)|محل|مستودع|وحدة")],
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

/** Every phone, e-mail and numbered address part, one spelling each. */
export function marketingContactsIn(text: string): MarketingKnownContact[] {
  return marketingTextReadings(text).flatMap(read);
}

function read(whole: string): MarketingKnownContact[] {
  const t = whole.replace(DATE, " ");
  const mails = t.match(EMAIL) ?? [];
  const phones = (t.replace(EMAIL, " ").match(PHONE) ?? []).map(phone);
  const places = PLACES.flatMap(([part, re]) =>
    [...t.matchAll(re)].map((m) => `${part} ${m[1]!.replace(/\s/g, "")}`));
  return [...mails.map((e) => ({ kind: "e-mail address" as const,
    way: e.toLowerCase() })),
  ...phones.map((way) => ({ kind: "phone number" as const, way })),
  ...places.map((way) => ({ kind: "postal address" as const, way }))];
}

type Chats = { status: string; floor?: Record<string, { value: string }> }[];

/** What the client called public, carrying what they filed as private. */
export type MarketingAllowed = string[] & { known?: readonly string[] };

/** Both lists from the client's confirmed chats and sign-up account. */
export function marketingAllowedOf(chats: Chats,
  account?: { email: string; mobile?: string | undefined }):
  MarketingAllowed {
  const lines = chats.filter((c) => c.status !== "open")
    .flatMap((c) => Object.entries(c.floor ?? {}));
  const of = (open: boolean) => lines
    .filter(([f]) => f.startsWith("public") === open).map(([, v]) => v.value);
  return Object.assign(of(true), { known: [...of(false),
    ...(account ? [account.email, account.mobile ?? ""] : [])] });
}

/** The private contacts: those filed, less any also called public. */
function privateOf(allowed: MarketingAllowed): MarketingKnownContact[] {
  const ok = new Set(marketingContactsIn(allowed.join("\n"))
    .map((c) => c.way));
  const all = marketingContactsIn((allowed.known ?? []).join("\n"));
  return [...new Map(all.filter((c) => !ok.has(c.way))
    .map((c) => [c.way, c])).values()];
}

/** Why these words may not go out; null when they may. */
export function marketingContactRefusal(texts: string[],
  allowed: MarketingAllowed): string | null {
  const bad = marketingKnownHeld(texts, privateOf(allowed));
  return bad ? `not published: it holds ${bad.kind.startsWith("e")
    ? "an" : "a"} ${bad.kind} the client did not call public` : null;
}

/** The one question more for the seat that reads a piece before it goes
 * out; empty when nothing is private. */
export function marketingPrivateQuestion(allowed: MarketingAllowed): string {
  const list = privateOf(allowed).map((c) => `- ${c.kind}: ${c.way}`);
  return list.length ? ["## Contacts the client called private", ...list,
    "One question more: does the piece give away any of these, in any "
    + "words or form (digits spelt as words, split up, disguised or "
    + "described)? If it does, that is a blocking finding: say where, "
    + "without repeating the contact."].join("\n") : "";
}
