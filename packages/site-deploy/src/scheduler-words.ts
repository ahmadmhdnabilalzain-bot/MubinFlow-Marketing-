// What the client reads from the order rules (LEDGER 4rg, 4rh, 4rm):
// plain words in English and in formal Arabic. No ids, no jargon. The
// words are the `order-notes` group of the client Arabic store
// (org/client-arabic/): the Arabic is shown once the group has its gate
// record (4me); until then the client reads the English.
import { marketingClientLine, marketingClientLineHeld }
  from "@payroll/contract";

type Note = { en: string; ar: string };

const say = (key: string, vars: Record<string, string> = {}): Note =>
  marketingClientLine(`order-notes.${key}`, vars);

export const OWES_WORDS: Note = say("owes");

/** The client's own files an order waits for, by name. */
export const owesFile = (name: string): Note => say("owesFile", { name });
/** What is still needed, in the words of the seat that read their files. */
export const owesMissing = (words: string): Note =>
  say("owesMissing", { words });

export const NOTES = {
  nudge: (owes: Note): Note => ({
    en: say("nudge", { owes: owes.en }).en,
    ar: say("nudge", { owes: owes.ar }).ar }),
  closed: (owes: Note, at: string): Note => {
    const day = new Intl.DateTimeFormat("en-GB", { day: "numeric",
      month: "long", year: "numeric", timeZone: "Asia/Dubai" })
      .format(new Date(at));
    // held in English, so what was asked is named in English too
    const ar = marketingClientLineHeld("order-notes.closed")
      ? owes.en : owes.ar;
    return { en: say("closed", { owes: owes.en, day }).en,
      ar: say("closed", { owes: ar, day }).ar };
  },
  issue: (link?: string): Note => {
    const base = say("issue");
    if (!link) return base;
    const more = say("issueLink", { link });
    return { en: `${base.en} ${more.en}`, ar: `${base.ar} ${more.ar}` };
  },
};
