// What each file of the logo kit is for, in English and Arabic, kept
// in the zip as README.txt so the client who opens it knows where each
// file goes. The wording makes no claim that any file is official or
// accepted by an authority: the stamp is artwork for the client's own
// stamp maker. The lines live in the gated store (group `logo-readme`,
// LEDGER 4me): the Arabic shows once its gate record passes.
import { adsLine } from "./ads-lines";

export const LOGO_KIT_PARTS = ["logo/", "business-cards/", "signature/",
  "stamp/", "guide/"] as const;


const PARTS: [string, string][] = [["logo/", "logo"],
  ["business-cards/", "cards"], ["signature/", "signature"],
  ["stamp/", "stamp"], ["guide/", "guide"]];
const COLUMN = 17;
/** One part: its folder, then its stored words, set in a column. */
const part = (l: "en" | "ar", [folder, key]: [string, string]) =>
  adsLine(`logo-readme.${key}`)[l].split("\n").map((t, i) =>
    (i === 0 ? folder.padEnd(COLUMN) : " ".repeat(COLUMN)) + t);
// the strategy/ folder rides only in a kit whose order asked for naming;
// its line is held in English (org/client-arabic/held.json, 4wa)
const STRATEGY: [string, string] = ["strategy/", "strategy"];
const rows = (l: "en" | "ar", strategy: boolean) => [
  adsLine("logo-readme.title")[l], "", ...PARTS.flatMap((p) => part(l, p)),
  ...(strategy ? strategyRows(l) : [])];
const strategyRows = (l: "en" | "ar") => part(l, STRATEGY);

/** The README of the kit, both languages, as the zip holds it. The
 * Arabic half is left out while the group has no passing record.
 * `strategy`: the kit holds the naming pages (strategy/). */
export const logoKitReadme = (strategy = false): string => {
  const en = rows("en", strategy), ar = rows("ar", strategy);
  const same = en.join("\n") === ar.join("\n");
  return `${(same ? en : [...en, "", "----", "", ...ar]).join("\n")}\n`;
};
