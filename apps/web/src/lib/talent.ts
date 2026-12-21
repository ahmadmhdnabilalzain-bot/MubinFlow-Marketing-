// The rules of the talent sign-up (LEDGER 4wc, 4ga, 4gc), pure: what a
// creator or a photographer must give before a record is made. No
// permit means no UGC sign-up; the IBAN is checked; prices are
// positive AED amounts; the age is 18 or over.
import {
  SAMPLE_CATEGORIES, SHOOT_OPTIONS, UGC_OPTIONS,
} from "./talent-options";

export type Kind = "creator" | "shooter";
export type FileIn = { name: string; bytes: Uint8Array };
export type Raw = {
  name: string; age: string; nationality: string; languages: string;
  availability: string; line: string; city: string; emirate: string;
  postcode: string; iban: string;
  accounts: { platform: string; handle: string; followers: string;
    engagement: string }[];
  prices: Record<string, string>;
  permit: FileIn | null;
  samples: (FileIn & { category: string })[];
  consent: boolean;
};
export type Code = "bad-name" | "bad-age" | "under-age" | "bad-nationality"
  | "no-language" | "bad-availability" | "bad-address" | "no-account"
  | "bad-account" | "bad-price" | "missing-price" | "bad-iban"
  | "no-permit" | "bad-permit" | "no-sample" | "bad-sample" | "no-consent";

const MB = 1024 * 1024;
export const LIMITS = { permit: 8 * MB, photo: 8 * MB, video: 40 * MB,
  samples: 12 };

/** What a file is, from its first bytes (the name is not trusted). */
export function sniff(b: Uint8Array):
"pdf" | "png" | "jpg" | "webp" | "mp4" | null {
  const at = (i: number, s: string) =>
    [...s].every((c, k) => b[i + k] === c.charCodeAt(0));
  if (at(0, "%PDF-")) return "pdf";
  if (b[0] === 0x89 && at(1, "PNG")) return "png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (at(0, "RIFF") && at(8, "WEBP")) return "webp";
  return at(4, "ftyp") ? "mp4" : null;
}

/** A UAE IBAN: AE, two check digits, then 19 digits; mod 97 holds. */
export function ibanOk(raw: string): boolean {
  const v = raw.replace(/\s+/g, "").toUpperCase();
  if (!/^AE\d{21}$/.test(v)) return false;
  const moved = v.slice(4) + v.slice(0, 4);
  let rest = 0;
  for (const ch of moved) {
    const n = ch >= "A" ? ch.charCodeAt(0) - 55 : Number(ch);
    rest = Number(`${rest}${n}`) % 97;
  }
  return rest === 1;
}
export const ibanClean = (raw: string) =>
  raw.replace(/\s+/g, "").toUpperCase();
/** All a page may show of an IBAN. */
export const ibanLast4 = (raw: string) => ibanClean(raw).slice(-4);

/** An amount of dirhams above zero, as "120.00", or null. */
export function aed(raw: string | undefined): string | null {
  const v = (raw ?? "").trim().replace(/,/g, "");
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(v) || Number(v) <= 0) return null;
  return Number(v).toFixed(2);
}

export type Draft = {
  name: string; age: number; nationality: string; languages: string[];
  availability: string; address: { line: string; city: string;
    emirate: string; postcode?: string };
  accounts: { platform: string; handle: string; followers: number;
    engagement: number }[];
  prices: { option: string; aed: string }[];
  iban: string; permit: FileIn | null;
  samples: { file: FileIn; category: string; media: "photo" | "video" }[];
};
type Out = { ok: true; draft: Draft } | { ok: false; code: Code };
const no = (code: Code): Out => ({ ok: false, code });
const words = (s: string, min: number, max: number) =>
  s.trim().length >= min && s.trim().length <= max;

function accountsOf(raw: Raw["accounts"], need: boolean) {
  const rows = raw.filter((a) => a.handle.trim() !== "");
  if (need && rows.length === 0) return "no-account" as const;
  const out: Draft["accounts"] = [];
  for (const a of rows) {
    const followers = Number(a.followers);
    const engagement = Number(a.engagement || "0");
    if (!Number.isInteger(followers) || followers < 0
      || !Number.isFinite(engagement) || engagement < 0
      || engagement > 100 || a.platform.trim() === "") return "bad-account";
    out.push({ platform: a.platform.trim(), handle: a.handle.trim(),
      followers, engagement });
  }
  return out;
}

function pricesOf(kind: Kind, raw: Raw["prices"]) {
  const options = kind === "creator" ? UGC_OPTIONS : SHOOT_OPTIONS;
  const out: Draft["prices"] = [];
  for (const o of options) {
    const given = (raw[o.id] ?? "").trim();
    if (given === "") {
      if (kind === "creator") return "missing-price" as const;
      continue;
    }
    const a = aed(given);
    if (a === null) return "bad-price" as const;
    out.push({ option: o.id, aed: a });
  }
  return out.length === 0 ? "missing-price" as const : out;
}

function samplesOf(raw: Raw["samples"], need: boolean) {
  const out: Draft["samples"] = [];
  for (const s of raw) {
    if (s.bytes.length === 0) continue;
    const t = sniff(s.bytes);
    const media = t === "mp4" ? "video" : t && t !== "pdf" ? "photo" : null;
    const cap = media === "video" ? LIMITS.video : LIMITS.photo;
    if (!media || s.bytes.length > cap
      || !SAMPLE_CATEGORIES.some((c) => c.id === s.category)) {
      return "bad-sample" as const;
    }
    out.push({ file: s, category: s.category, media });
  }
  if (out.length > LIMITS.samples) return "bad-sample" as const;
  return need && out.length === 0 ? "no-sample" as const : out;
}

/** The person's own details: name, age, tongue, place. */
function personOf(raw: Raw) {
  const name = raw.name.trim();
  if (!words(name, 2, 80)) return "bad-name" as const;
  const age = Number(raw.age);
  if (!Number.isInteger(age) || age > 99) return "bad-age" as const;
  if (age < 18) return "under-age" as const;
  if (!words(raw.nationality, 2, 60)) return "bad-nationality" as const;
  const languages = raw.languages.split(/[,;\n]/).map((s) => s.trim())
    .filter((s) => s.length >= 2 && s.length <= 30).slice(0, 10);
  if (languages.length === 0) return "no-language" as const;
  if (!words(raw.availability, 2, 300)) return "bad-availability" as const;
  if (!words(raw.line, 3, 120) || !words(raw.city, 2, 60)
    || !words(raw.emirate, 2, 40)) return "bad-address" as const;
  const post = raw.postcode.trim();
  return { name, age, nationality: raw.nationality.trim(), languages,
    availability: raw.availability.trim(),
    address: { line: raw.line.trim(), city: raw.city.trim(),
      emirate: raw.emirate.trim(), ...(post ? { postcode: post } : {}) } };
}

/** Checks a whole sign-up; the first thing wrong is the code. */
export function checkTalent(kind: Kind, raw: Raw): Out {
  const who = personOf(raw);
  if (typeof who === "string") return no(who);
  const accounts = accountsOf(raw.accounts, kind === "creator");
  if (typeof accounts === "string") return no(accounts);
  const prices = pricesOf(kind, raw.prices);
  if (typeof prices === "string") return no(prices);
  if (!ibanOk(raw.iban)) return no("bad-iban");
  if (kind === "creator") {
    if (!raw.permit || raw.permit.bytes.length === 0) return no("no-permit");
    const t = sniff(raw.permit.bytes);
    if (!t || t === "webp" || t === "mp4"
      || raw.permit.bytes.length > LIMITS.permit) return no("bad-permit");
  }
  const samples = samplesOf(raw.samples, kind === "shooter");
  if (typeof samples === "string") return no(samples);
  if (!raw.consent) return no("no-consent");
  return { ok: true, draft: { ...who, accounts, prices,
    iban: ibanClean(raw.iban),
    permit: kind === "creator" ? raw.permit : null, samples } };
}
