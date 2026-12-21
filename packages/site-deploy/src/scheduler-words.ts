// What the client reads from the order rules (LEDGER 4rg, 4rh, 4rm):
// plain words in English and in formal Arabic. No ids, no jargon. The
// words are the `order-notes` group of the client Arabic store
// (org/client-arabic/): the Arabic is shown once the group has its gate
// record (4me); until then the client reads the English.
import { marketingClientLine } from "@payroll/contract";

type Note = { en: string; ar: string };

const say = (key: string, vars: Record<string, string> = {}): Note =>
  marketingClientLine(`order-notes.${key}`, vars);

export const OWES_WORDS: Note = say("owes");

export const NOTES = {
  nudge: (owes: Note): Note => ({
    en: say("nudge", { owes: owes.en }).en,
    ar: say("nudge", { owes: owes.ar }).ar }),
  closed: say("closed"),
  issue: (link?: string): Note => {
    const base = say("issue");
    if (!link) return base;
    const more = say("issueLink", { link });
    return { en: `${base.en} ${more.en}`, ar: `${base.ar} ${more.ar}` };
  },
};
