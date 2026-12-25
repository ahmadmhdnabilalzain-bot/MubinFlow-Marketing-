// The logo order's lines that must be said before the client pays: the
// exact words the stamp will carry, the health statement, the English
// name the lockup needs, and the Arabic lines the files print. Code
// writes them into the list the client approves; nothing is cleared
// that the approved list does not hold word for word.
import { marketingClientLine } from "./marketing-client-arabic";
import { marketingCardHolds, marketingCardLineHeads, marketingCardLines }
  from "./marketing-logo-people";

const say = (id: string) =>
  marketingClientLine(`intake-logo-identity.${id}`).en;

export type LogoFloor = Readonly<Record<string, string | undefined>>;
/** The languages the client's answer asks for, as the one reader of
 * that answer gives them (tools/lib/social-languages.mjs). */
export type LogoLangs = readonly ("en" | "ar")[] | undefined;

const ARABIC = /[\u0600-\u06FF]/;

/** More Arabic letters than others: one Arabic word in a Latin line
 * does not make it the Arabic line. */
const mostlyArabic = (s: string) => {
  const letters = s.match(/\p{L}/gu) ?? [];
  return letters.filter((c) => ARABIC.test(c)).length * 2 > letters.length;
};

/** The Latin and Arabic parts of "Name / الاسم", each as written. */
export function marketingLogoNameParts(say: string):
{ en: string; ar: string } {
  const parts = say.split(/\s*(?:[/|\n,،]| - )\s*/).filter(Boolean);
  return { en: parts.find((p) => !ARABIC.test(p))?.trim() ?? "",
    ar: parts.find((p) => ARABIC.test(p))?.trim() ?? "" };
}

/** A licence needs both its number and the authority that issued it. */
export function marketingLogoLicence(say: string):
{ number: string; authority: string } | undefined {
  const m = /(\d{4,})[\s,;:-]*(.{4,})/s.exec(say);
  return m ? { number: m[1]!, authority: m[2]!.trim() } : undefined;
}

/** The words of the stamp from the client's own answers, or undefined
 * while the name or the licence is missing. */
export function marketingStampWords(floor: LogoFloor, langs: LogoLangs):
{ en: string; ar?: string; number: string; authority: string }
| undefined {
  const say = (k: string) => (floor[k] ?? "").trim();
  const names = marketingLogoNameParts(say("names"));
  const legal = marketingLogoNameParts(say("legalName"));
  const en = legal.en || names.en;
  const lic = marketingLogoLicence(say("licenceNumber"));
  if (!en || !lic) return undefined;
  const ar = langs?.includes("ar") ? legal.ar || names.ar : "";
  // the stamp has a line per chosen language: never one not shown
  if (langs?.includes("ar") && !ar) return undefined;
  return { en, ...(ar ? { ar } : {}), ...lic };
}

const stampHead = () => say("stamp.words").split("{words}")[0]!;
const ours = () =>
  [stampHead(), say("stamp.waits"), say("stamp.long"),
    say("health.stated"), ...marketingCardLineHeads()];

export const marketingStampLine = (floor: LogoFloor, langs: LogoLangs):
string | undefined => {
  const w = marketingStampWords(floor, langs);
  const line = w && `${stampHead()}${[w.en, w.ar, `No. ${w.number}`,
    w.authority].filter(Boolean).join(" | ")}`;
  // a line too long to be shown whole is never approved: the stamp waits
  return line && line.length <= 300 ? line : undefined;
};

/** A list without the lines code wrote into it. */
export const marketingLogoOwnList = (list: readonly string[]):
string[] => list.filter((l) => !ours().some((p) => l.startsWith(p)));

const NAMED = /\bstamps?\b|ختم|الأختام/i;
// the words of the stamp item itself, so the items beside it are kept
const STAMP = "(?:(?:an?|the|your|company|rubber|round|rectangular)\\s+)*"
  + "(?:stamps?(?:\\s+(?:artwork|designs?|files?))?"
  + "|ختم(?:\\s+الشركة)?|الأختام)";
// a stamp after other items: ", company stamp", " and stamp artwork"
const JOINED = new RegExp("(?:\\s*[,،+&]|\\s+and\\b|\\s+و)\\s*(?:and\\s+|و)?"
  + `${STAMP}(?=\\s*(?:$|[,.;،+&]|and\\b)|\\s+و)`, "gi");
// a stamp before other items: "Company stamp, ...", "ختم الشركة و..."
const LEADS = new RegExp(`^\\s*${STAMP}\\s*`
  + "(?:[,،+&]\\s*(?:and\\s+|و)?|and\\s+|و)", "i");
// "cards with stamp space": the cards stay, the words on the stamp leave
const A = "(?:(?:a|the)\\s+)?", CO = "(?:company\\s+)?";
const ROOM = new RegExp(`\\s+with\\s+${A}(?:(?:space|room|area|box)\\s+for`
  + `\\s+${A}${CO}stamp|${CO}stamp(?:\\s+(?:space|area|box))?)\\b`, "gi");
// "Logo, stamp, and letterhead" leaves no comma before the last "and"
const paired = (l: string, was: string) => (l === was ? l
  : l.replace(/^([^,،]*),(\s+(?:and|&)\s[^,،]*)$/, "$1$2"));
// words that only describe the stamp go with it
const DESCRIBES =
  /^(?:(?:round|rectangular|blue|black|in|with)\b|دائري|مستطيل)/i;
const unled = (l: string) => {
  const rest = l.replace(LEADS, "");
  if (rest !== l && DESCRIBES.test(rest)) return "";
  return rest === l ? l : rest.charAt(0).toUpperCase() + rest.slice(1);
};

/** The agent's lines without the stamp, for an order whose stamp waits:
 * nothing beside the waiting line may promise it. */
export const marketingLogoUnstamped = (list: readonly string[]):
string[] => list.map((l) => paired(
  unled(l.replace(ROOM, "")).replace(JOINED, ""), l))
  .filter((l) => l !== "" && !NAMED.test(l));

export const marketingLogoStampWaits = (list: readonly string[]):
boolean => list.includes(say("stamp.waits"))
  || list.includes(say("stamp.long"));

/** The lines code adds to a logo order's list. */
export function marketingLogoLines(floor: LogoFloor, langs: LogoLangs,
  sector: string | undefined, yes: (say: string) => boolean): string[] {
  const line = marketingStampLine(floor, langs);
  // the words are all there but make too long a line: say that
  const long = !line && marketingStampWords(floor, langs) !== undefined;
  const stamp = line && yes(floor["stampYes"] ?? "") ? line
    : say(long ? "stamp.long" : "stamp.waits");
  return [...marketingCardLines(floor), stamp, ...(sector === "health"
    && yes(floor["wordingApproved"] ?? "") ? [say("health.stated")] : [])];
}

const flat = (s: string) => s.normalize("NFKC").replace(/\s+/g, " ")
  .replace(/^[\s.,،;]+|[\s.,،;]+$/g, "");

/** The items of a list answer. */
export const marketingLogoItems = (say: string): string[] =>
  say.split(/[,;\n،]+/).map((s) => s.trim()).filter(Boolean).slice(0, 12);

/** The Arabic lines the kit's files print that are still owed: each is
 * the client's own typed words, never a translation of ours. */
function arabicOwed(floor: LogoFloor, typed: string): string[] {
  const has = flat(typed);
  const own = (s: string) => mostlyArabic(s) && has.includes(flat(s));
  const at = (k: string) => (floor[k] ?? "").trim();
  const items = marketingLogoItems(at("servicesAr"));
  const legal = marketingLogoNameParts(at("legalName"));
  const names = marketingLogoNameParts(at("names"));
  const owed: [string, boolean][] = [
    ["name", !!names.ar],
    ["legal", !legal.en || !!legal.ar],
    ["about", own(at("aboutAr"))],
    ["services", items.length > 0 && items.every(own)
      && items.length === marketingLogoItems(at("services")).length],
    ["address", own(at("addressAr"))],
    ["authority", !marketingLogoLicence(at("licenceNumber"))
      || own(at("authorityAr"))]];
  return owed.filter(([, ok]) => !ok).map(([line]) =>
    marketingClientLine("intake-logo-identity.hold.arabic",
      { line: say(`line.${line}`) }).en);
}

/** What stops a logo order before payment, in plain sentences. `typed`
 * is everything the client wrote themselves. */
export function marketingLogoHolds(floor: LogoFloor, langs: LogoLangs,
  sector: string | undefined, yes: (say: string) => boolean,
  typed: string): string[] {
  const out: string[] = [];
  const names = floor["names"];
  if ((names && !marketingLogoNameParts(names).en)
    || (langs && !langs.includes("en"))) out.push(say("hold.english"));
  if (langs?.includes("ar")) out.push(...arabicOwed(floor, typed));
  const has = flat(typed);
  out.push(...marketingCardHolds(floor, !!langs?.includes("ar"), yes,
    (s) => mostlyArabic(s) && has.includes(flat(s))));
  if (sector === "health" && !yes(floor["wordingApproved"] ?? "")) {
    out.push(say("hold.health"));
  }
  return out;
}

/** True when the approved list holds this very stamp line. */
export const marketingStampCleared = (floor: LogoFloor, langs: LogoLangs,
  approved: readonly string[]): boolean => {
  const line = marketingStampLine(floor, langs);
  return line !== undefined && approved.includes(line);
};

export const marketingHealthStated = (approved: readonly string[]):
boolean => approved.includes(say("health.stated"));
