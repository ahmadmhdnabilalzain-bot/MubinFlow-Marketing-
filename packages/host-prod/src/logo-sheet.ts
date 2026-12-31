// The logo kit's fact sheet from the client's own intake answers (5be).
// Payment is shut while one is missing (marketingLogoMissing); none is
// invented and nothing is translated. Only the languages the client chose
// are kept.
import { marketingFactNone, marketingHealthStated, marketingKitSector,
  marketingLogoItems, marketingLogoLicence, marketingLogoMissing,
  marketingPublicEmail, marketingPublicPhones,
  marketingLogoNameParts, marketingStampCleared, marketingStampWords }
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

/** Reads a language answer (tools/lib/social-languages.mjs). */
export type Asked = (text: string) => ("en" | "ar")[] | undefined;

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

const BRIEF = ["contact", "offer", "goal", "whyUs", "feel"] as const;

export function logoSheet({ floor, sector, confirmedAt, approved = [] }:
  SheetInput, asked: Asked): LogoSheetMade {
  const say = (k: string) => (floor[k] ?? "").trim();
  const languages = asked(say("language")) ?? [];
  const names = marketingLogoNameParts(say("names"));
  const email = marketingPublicEmail(say("publicEmail"));
  const tel = marketingPublicPhones(say("publicPhone"));
  const address = marketingFactNone(say("publicAddress"))
    ? "" : say("publicAddress");
  const services = marketingLogoItems(say("services"));
  // the client's own Arabic lines, only when Arabic is chosen
  const ar = (k: string) => (languages.includes("ar") ? say(k) : "");
  const arabic = (k: string) => (ar(k) ? { ar: ar(k) } : {});
  const servicesAr = marketingLogoItems(ar("servicesAr"));
  const missing = marketingLogoMissing(floor, sector, languages);
  if (missing.length) return { ok: false, missing };
  const trade: Both = { en: names.en,
    ...(languages.includes("ar") ? { ar: names.ar } : {}) };
  const legal = marketingLogoNameParts(say("legalName"));
  const web = webOf(say("website"));
  const sheet = { sector: marketingKitSector(sector!), tradeName: trade,
    languages,
    legalName: legal.en ? { en: legal.en,
      ...(trade.ar && legal.ar ? { ar: legal.ar } : {}) } : trade,
    ...(address ? { address: { en: address, ...arabic("addressAr"),
      status: "confirmed" } } : {}),
    phones: tel, ...(email ? { email } : {}),
    about: { en: say("about"), ...arabic("aboutAr") },
    services: services.map((en, i) => ({ en,
      ...(servicesAr[i] ? { ar: servicesAr[i] } : {}) })),
    ...(web ? { web } : {}),
    ...licenceOf(say("licenceNumber"), ar("authorityAr")),
    ...cleared(floor, languages, approved),
    ...(confirmedAt ? { signed: { by: say("contact").split(",")[0]!.trim()
      || "the approver", role: "approver",
    on: confirmedAt.slice(0, 10) } } : {}) };
  return { ok: true, sheet, languages,
    brief: Object.fromEntries(BRIEF.map((k) => [k, say(k)])) };
}
