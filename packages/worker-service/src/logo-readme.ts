// What each file of the logo kit is for, in English and Arabic, kept
// in the zip as README.txt so the client who opens it knows where each
// file goes. The wording makes no claim that any file is official or
// accepted by an authority: the stamp is artwork for the client's own
// stamp maker. The lines live in the gated store (group `logo-readme`,
// LEDGER 4me): the Arabic shows once its gate record passes.
import { adsLine } from "./ads-lines";

export const LOGO_KIT_PARTS = ["logo/", "business-cards/", "signature/",
  "letterhead/", "deck/", "stamp/", "guide/"] as const;


const PARTS: [string, string][] = [["logo/", "logo"],
  ["business-cards/", "cards"], ["signature/", "signature"],
  ["letterhead/", "letterhead"], ["deck/", "deck"],
  ["stamp/", "stamp"], ["guide/", "guide"]];
const COLUMN = 17;
/** One part: its folder, then its stored words, set in a column. */
const part = (l: "en" | "ar", [folder, key]: [string, string]) =>
  adsLine(`logo-readme.${key}`)[l].split("\n").map((t, i) =>
    (i === 0 ? folder.padEnd(COLUMN) : " ".repeat(COLUMN)) + t);
const rows = (l: "en" | "ar") => [
  adsLine("logo-readme.title")[l], "", ...PARTS.flatMap((p) => part(l, p))];

/** The README of the kit, both languages, as the zip holds it. The
 * Arabic half is left out while the group has no passing record. */
export const logoKitReadme = (): string => {
  const en = rows("en"), ar = rows("ar");
  const same = en.join("\n") === ar.join("\n");
  return `${(same ? en : [...en, "", "----", "", ...ar]).join("\n")}\n`;
};
