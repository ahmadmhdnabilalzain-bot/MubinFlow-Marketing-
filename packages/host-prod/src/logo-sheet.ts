// The logo kit's fact sheet from the client's own intake answers (5be).
// A fact not given is named so it can be asked: none is invented, and
// nothing is translated. Only the languages the client chose are kept.
export type SheetInput = { floor: Record<string, string>;
  sector?: string | undefined; confirmedAt?: string | undefined };

type Both = { en: string; ar?: string };
export type LogoSheetMade =
  | { ok: false; missing: string[] }
  | { ok: true; sheet: Record<string, unknown> & { tradeName: Both;
      licence?: { number: { value: string } }; web?: string };
    brief: Record<string, string>; languages: ("en" | "ar")[] };

const SECTORS = ["trade", "contracting", "professional-services",
  "hospitality", "health"];
const ARABIC = /[\u0600-\u06FF]/;

function languagesOf(say: string): ("en" | "ar")[] {
  const both = /\bboth\b|كلا/i.test(say);
  return [...(both || /english|انجليز|إنجليز/i.test(say) ? ["en"] : []),
    ...(both || /arabic|عرب/i.test(say) ? ["ar"] : [])] as ("en" | "ar")[];
}

/** The Latin and Arabic parts of "Name / الاسم", each as written. */
function split(say: string): { en: string; ar: string } {
  const parts = say.split(/\s*(?:[/|\n,،]| - )\s*/).filter(Boolean);
  return { en: parts.find((p) => !ARABIC.test(p))?.trim() ?? "",
    ar: parts.find((p) => ARABIC.test(p))?.trim() ?? "" };
}

const phones = (say: string) => (say.match(/\+?\d[\d ()-]{6,}\d/g) ?? [])
  .map((p) => p.trim());
const emailOf = (say: string) => /[\w.+-]+@[\w-]+(\.[\w-]+)+/.exec(say)?.[0];
const webOf = (say: string) => /https?:\/\/[^\s,]+/i.exec(say)?.[0];
const listOf = (say: string) => say.split(/[,;\n،]+/).map((s) => s.trim())
  .filter(Boolean).slice(0, 12);

/** A licence needs both its number and the authority that issued it. */
function licenceOf(say: string) {
  const m = /(\d{4,})[\s,;:-]*(.{4,})/s.exec(say);
  return m ? { licence: { number: { value: m[1]!, status: "confirmed" },
    authority: { en: m[2]!.trim(), status: "confirmed" } } } : {};
}

const BRIEF = ["contact", "offer", "goal", "whyUs", "feel"] as const;

export function logoSheet({ floor, sector, confirmedAt }: SheetInput):
  LogoSheetMade {
  const say = (k: string) => (floor[k] ?? "").trim();
  const languages = languagesOf(say("language"));
  const names = split(say("names"));
  const email = emailOf(say("publicEmail"));
  const tel = phones(say("publicPhone"));
  const services = listOf(say("services"));
  const missing = [
    ...(sector && SECTORS.includes(sector) ? [] : ["sector"]),
    ...(languages.length ? [] : ["language"]),
    ...(names.en ? [] : ["English name"]),
    ...(languages.includes("ar") && !names.ar ? ["Arabic name"] : []),
    ...(say("publicAddress") ? [] : ["public address"]),
    ...(tel.length ? [] : ["public phone"]),
    ...(email ? [] : ["public email"]),
    ...(say("about") ? [] : ["about the business"]),
    ...(services.length ? [] : ["services"]),
  ];
  if (missing.length) return { ok: false, missing };
  const trade: Both = { en: names.en,
    ...(languages.includes("ar") ? { ar: names.ar } : {}) };
  const legal = split(say("legalName"));
  const web = webOf(say("website"));
  const sheet = { sector: sector!, tradeName: trade,
    legalName: legal.en ? { en: legal.en,
      ...(trade.ar && legal.ar ? { ar: legal.ar } : {}) } : trade,
    address: { en: say("publicAddress"), status: "confirmed" },
    phones: tel, email: email!, about: { en: say("about") },
    services: services.map((en) => ({ en })),
    ...(web ? { web } : {}), ...licenceOf(say("licenceNumber")),
    ...(confirmedAt ? { signed: { by: say("contact").split(",")[0]!.trim()
      || "the approver", role: "approver",
    on: confirmedAt.slice(0, 10) } } : {}) };
  return { ok: true, sheet, languages,
    brief: Object.fromEntries(BRIEF.map((k) => [k, say(k)])) };
}
