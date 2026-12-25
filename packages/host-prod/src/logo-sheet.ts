// The logo kit's fact sheet from the client's own intake answers (5be).
// A fact not given is named so it can be asked: none is invented, and
// nothing is translated. Only the languages the client chose are kept.
import { marketingCardChoices, marketingHealthStated,
  marketingLogoItems, marketingLogoLicence, marketingLogoNameParts,
  marketingLogoPeople, marketingStampCleared, marketingStampWords }
  from "@payroll/contract";

export type SheetInput = { floor: Record<string, string>;
  sector?: string | undefined; confirmedAt?: string | undefined;
  /** The list the client approved. */
  approved?: string[] | undefined };

type Both = { en: string; ar?: string };
export type LogoSheetMade =
  | { ok: false; missing: string[] }
  | { ok: true; sheet: Record<string, unknown> & { tradeName: Both;
      licence?: { number: { value: string } }; web?: string };
    brief: Record<string, string>; languages: ("en" | "ar")[] };

const SECTORS = ["trade", "contracting", "professional-services",
  "hospitality", "health"];

/** The form's own sector words in the kit's: a client is never asked
 * after payment to restate the business in ours. */
const FORM_SECTOR: Record<string, string> = { "food-drink": "hospitality",
  events: "hospitality", consumer: "trade", hardware: "trade",
  software: "professional-services", law: "professional-services",
  property: "professional-services" };

/** Reads a language answer (tools/lib/social-languages.mjs). */
export type Asked = (text: string) => ("en" | "ar")[] | undefined;

const phones = (say: string) => (say.match(/\+?\d[\d ()-]{6,}\d/g) ?? [])
  .map((p) => p.trim());
const emailOf = (say: string) => /[\w.+-]+@[\w-]+(\.[\w-]+)+/.exec(say)?.[0];
const webOf = (say: string) => /https?:\/\/[^\s,]+/i.exec(say)?.[0];
function licenceOf(say: string, ar: string) {
  const m = marketingLogoLicence(say);
  return m ? { licence: { number: { value: m.number, status: "confirmed" },
    authority: { en: m.authority, ...(ar ? { ar } : {}),
      status: "confirmed" } } } : {};
}

/** The stamp's words and the health statement, only as the client
 * approved them in the list they paid on. */
function cleared(floor: Record<string, string>,
  langs: ("en" | "ar")[], approved: string[]) {
  const words = marketingStampWords(floor, langs);
  const yes = marketingStampCleared(floor, langs, approved);
  return { ...(yes && words ? { wordingCleared: true, stampWording: {
    en: words.en, ...(words.ar ? { ar: words.ar } : {}) } } : {}),
  ...(marketingHealthStated(approved)
    ? { publicWordingApproved: true } : {}) };
}

/** The people on the cards and signatures, as the client gave them. */
function peopleOf(floor: Record<string, string>, ar: boolean) {
  return marketingLogoPeople(floor).people.filter((p) => p.name && p.title)
    .map((p) => ({ status: "confirmed",
      name: { en: p.name, ...(ar && p.nameAr ? { ar: p.nameAr } : {}) },
      title: { en: p.title, ...(ar && p.titleAr ? { ar: p.titleAr } : {}) },
      ...(p.phone ? { phone: p.phone } : {}),
      ...(p.email ? { email: p.email } : {}) }));
}

/** The card choices the client answered. */
function cardsAsked(floor: Record<string, string>) {
  const got = marketingCardChoices(floor, (s) => /^(yes|نعم)/i.test(s));
  return { ...(got.faces ? { cardFaces: got.faces } : {}),
    ...(got.qr === false ? { cardQr: false } : {}) };
}

const BRIEF = ["contact", "offer", "goal", "whyUs", "feel"] as const;

export function logoSheet({ floor, sector, confirmedAt, approved = [] }:
  SheetInput, asked: Asked): LogoSheetMade {
  const say = (k: string) => (floor[k] ?? "").trim();
  const languages = asked(say("language")) ?? [];
  const names = marketingLogoNameParts(say("names"));
  const email = emailOf(say("publicEmail"));
  const tel = phones(say("publicPhone"));
  const services = marketingLogoItems(say("services"));
  // the client's own Arabic lines, only when Arabic is chosen
  const ar = (k: string) => (languages.includes("ar") ? say(k) : "");
  const arabic = (k: string) => (ar(k) ? { ar: ar(k) } : {});
  const servicesAr = marketingLogoItems(ar("servicesAr"));
  const people = peopleOf(floor, languages.includes("ar"));
  const trades = sector && (FORM_SECTOR[sector] ?? sector);
  const missing = [
    ...(trades && SECTORS.includes(trades) ? [] : ["sector"]),
    ...(languages.length ? [] : ["language"]),
    ...(names.en ? [] : ["English name"]),
    ...(languages.includes("ar") && !names.ar ? ["Arabic name"] : []),
    ...(say("publicAddress") ? [] : ["public address"]),
    ...(tel.length ? [] : ["public phone"]),
    ...(email ? [] : ["public email"]),
    ...(say("about") ? [] : ["about the business"]),
    ...(services.length ? [] : ["services"]),
    ...(people.length ? [] : ["names on the cards"]),
  ];
  if (missing.length) return { ok: false, missing };
  const trade: Both = { en: names.en,
    ...(languages.includes("ar") ? { ar: names.ar } : {}) };
  const legal = marketingLogoNameParts(say("legalName"));
  const web = webOf(say("website"));
  const sheet = { sector: trades!, tradeName: trade, languages,
    legalName: legal.en ? { en: legal.en,
      ...(trade.ar && legal.ar ? { ar: legal.ar } : {}) } : trade,
    address: { en: say("publicAddress"), ...arabic("addressAr"),
      status: "confirmed" },
    phones: tel, email: email!,
    about: { en: say("about"), ...arabic("aboutAr") },
    services: services.map((en, i) => ({ en,
      ...(servicesAr[i] ? { ar: servicesAr[i] } : {}) })),
    ...(web ? { web } : {}),
    people, ...cardsAsked(floor),
    ...licenceOf(say("licenceNumber"), ar("authorityAr")),
    ...cleared(floor, languages, approved),
    ...(confirmedAt ? { signed: { by: say("contact").split(",")[0]!.trim()
      || "the approver", role: "approver",
    on: confirmedAt.slice(0, 10) } } : {}) };
  return { ok: true, sheet, languages,
    brief: Object.fromEntries(BRIEF.map((k) => [k, say(k)])) };
}
