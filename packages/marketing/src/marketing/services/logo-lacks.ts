// The logo facts a closed line still does not give (LEDGER 5dq): the
// maker's own reading, said to the client before any money is taken.
import {
  marketingLogoMissing, type MarketingIntakeChatState,
} from "@payroll/contract";
import { marketingLineNames } from "./intake-canon";

const WHAT: Readonly<Record<string, [field: string, words: string]>> = {
  language: ["language", "which languages: English, Arabic or both"],
  "English name": ["names", "your business name in English"],
  "Arabic name": ["names", "your business name in Arabic"],
  "public address": ["publicAddress",
    "your public address, or just \"none\""],
  "public phone": ["publicPhone", "your public phone number, or just "
    + "\"none\""],
  "public email": ["publicEmail", "your public e-mail address, or just "
    + "\"none\""],
  "about the business": ["about", "a few words about the business"],
  "services": ["services", "the list of your services"],
};

/** Only lines already answered: an unanswered one is owed by name. */
export function marketingLogoLacks(st: Pick<MarketingIntakeChatState,
  "floor" | "sector">): string[] {
  const floor = Object.fromEntries(Object.entries(st.floor)
    .map(([k, v]) => [k, v.value]));
  const names = marketingLineNames("language", floor["language"] ?? "");
  const languages = (names ?? []).map((n) => n === "arabic" ? "ar" : "en");
  // the sector is a must before the confirmation, so it is not named here
  return marketingLogoMissing(floor, st.sector, languages).flatMap((k) => {
    const at = WHAT[k];
    return at && floor[at[0]] !== undefined ? [at[1]] : [];
  });
}
