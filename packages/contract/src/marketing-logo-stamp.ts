// The logo order's lines that must be said before the client pays: the
// exact words the stamp will carry, the health statement, and the
// English name the lockup needs. Code writes them into the list the
// client approves; nothing is cleared that the approved list does not
// hold word for word.
import { marketingClientLine } from "./marketing-client-arabic";

const say = (id: string) =>
  marketingClientLine(`intake-logo-identity.${id}`).en;

export type LogoFloor = Readonly<Record<string, string | undefined>>;

const ARABIC = /[\u0600-\u06FF]/;
const HAS_ARABIC = /arab|emirati|\bar\b|both|bilingual|عرب|اللغتين/i;
const HAS_ENGLISH = /english|\ben\b|both|bilingual|[إا]نج?ليز|اللغتين/i;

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
export function marketingStampWords(floor: LogoFloor):
{ en: string; ar?: string; number: string; authority: string }
| undefined {
  const say = (k: string) => (floor[k] ?? "").trim();
  const names = marketingLogoNameParts(say("names"));
  const legal = marketingLogoNameParts(say("legalName"));
  const en = legal.en || names.en;
  const lic = marketingLogoLicence(say("licenceNumber"));
  if (!en || !lic) return undefined;
  const ar = HAS_ARABIC.test(say("language"))
    ? legal.ar || names.ar : "";
  return { en, ...(ar ? { ar } : {}), ...lic };
}

const stampHead = () => say("stamp.words").split("{words}")[0]!;
const ours = () =>
  [stampHead(), say("stamp.waits"), say("health.stated")];

export const marketingStampLine = (floor: LogoFloor):
string | undefined => {
  const w = marketingStampWords(floor);
  return w && `${stampHead()}${[w.en, w.ar, `No. ${w.number}`,
    w.authority].filter(Boolean).join(" | ")}`.slice(0, 300);
};

/** A list without the lines code wrote into it. */
export const marketingLogoOwnList = (list: readonly string[]):
string[] => list.filter((l) => !ours().some((p) => l.startsWith(p)));

/** The lines code adds to a logo order's list. */
export function marketingLogoLines(floor: LogoFloor,
  sector: string | undefined, yes: (say: string) => boolean): string[] {
  const line = marketingStampLine(floor);
  const stamp = line && yes(floor["stampYes"] ?? "") ? line
    : say("stamp.waits");
  return [stamp, ...(sector === "health"
    && yes(floor["wordingApproved"] ?? "") ? [say("health.stated")] : [])];
}

/** What stops a logo order before payment, in plain sentences. */
export function marketingLogoHolds(floor: LogoFloor,
  sector: string | undefined, yes: (say: string) => boolean): string[] {
  const out: string[] = [];
  const names = floor["names"], language = floor["language"];
  if ((names && !marketingLogoNameParts(names).en)
    || (language && HAS_ARABIC.test(language)
      && !HAS_ENGLISH.test(language))) {
    out.push(say("hold.english"));
  }
  if (sector === "health" && !yes(floor["wordingApproved"] ?? "")) {
    out.push(say("hold.health"));
  }
  return out;
}

/** True when the approved list holds this very stamp line. */
export const marketingStampCleared = (floor: LogoFloor,
  approved: readonly string[]): boolean => {
  const line = marketingStampLine(floor);
  return line !== undefined && approved.includes(line);
};

export const marketingHealthStated = (approved: readonly string[]):
boolean => approved.includes(say("health.stated"));
