// The kept-brand rule (LEDGER 4pu): a brand is not translated. When a
// client's Arabic name is its Latin brand name kept as written
// (`names.arKept`), Arabic copy holds the brand in Latin letters and
// holds no Arabic-script spelling of it.
import type { MarketingArabicFinding, MarketingArabicLine } from "./types";

/** `name`: the brand as written. `spellings`: Arabic-script spellings
 * of it that are known (a writer's or the sheet's), none allowed. */
export type MarketingKeptBrand = {
  name: string;
  spellings?: readonly string[];
};

const MARKS = /[\u064B-\u0652\u0640]/g;
const plain = (s: string) => s.replace(MARKS, "");
const has = (text: string, name: string) =>
  text.toLowerCase().includes(name.toLowerCase());

/** Faults of a line against a kept brand: an Arabic-script spelling of
 * the brand, and an Arabic line whose English source names the brand
 * while the Arabic does not hold it as written. */
export function marketingKeptBrandFaults(
  lines: readonly MarketingArabicLine[], brand: MarketingKeptBrand,
): MarketingArabicFinding[] {
  const out: MarketingArabicFinding[] = [];
  const bad = (brand.spellings ?? []).map(plain).filter((s) => s !== "");
  for (const l of lines) {
    const text = plain(l.ar);
    for (const s of bad.filter((b) => text.includes(b))) {
      out.push({ source: "engine", line: l.id, excerpt: s,
        message: `"${brand.name}" is a brand kept in Latin letters; an `
          + "Arabic-script spelling of it is a transliteration",
        fix: brand.name });
    }
    if (l.en !== undefined && has(l.en, brand.name)
      && !has(l.ar, brand.name)) {
      out.push({ source: "engine", line: l.id, excerpt: brand.name,
        message: `the English names "${brand.name}"; the Arabic must `
          + "hold the brand as written, not translated or transliterated" });
    }
  }
  return out;
}
