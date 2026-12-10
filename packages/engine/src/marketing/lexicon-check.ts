import { lexiconAttest } from "./lexicon-attest";
import type { LexiconVerdict } from "./lexicon-attest";
import { LEXICON_SEED } from "./lexicon-data";
import type { LexiconCountry, LexiconEntry } from "./lexicon-data";
import { lexiconFind } from "./lexicon-match";

export type LexiconFlag = {
  entry: string;
  word: string;
  start: number;
  end: number;
  verdict: LexiconVerdict;
  /** What to do, in the gulf-reader's terms. */
  action: string;
};

/** Flags each listed dialect word in `text` whose use in the target
 * country is not attested on `asOf`. A word that is attested there is
 * not flagged. LIMIT: only words on the list are known; a dialect word
 * that is not listed passes unseen, so this narrows the human read and
 * never replaces it. Within the rules we hold; no reader is implied. */
export function lexiconCheckText(text: string, country: LexiconCountry,
  asOf: string, entries: readonly LexiconEntry[] = LEXICON_SEED):
  LexiconFlag[] {
  const out: LexiconFlag[] = [];
  for (const entry of entries) {
    const verdict = lexiconAttest(entry, country, asOf);
    if (verdict.status === "attested") continue;
    for (const hit of lexiconFind(text, entry.word)) {
      out.push({ entry: entry.id, word: entry.word, start: hit.start,
        end: hit.end, verdict, action: actionFor(verdict) });
    }
  }
  return out.sort((a, b) => a.start - b.start);
}

function actionFor(v: LexiconVerdict): string {
  return v.status === "wrong-country"
    ? "use an attested phrase for this country, or the plain Modern "
      + "Standard line"
    : `not attested (${v.status}): replace with an attested phrase, or `
      + "the plain Modern Standard line; not found is a result, not a pass";
}

/** For one word, the verdict in each of the six markets (the six-market
 * test). Gives nothing for a word that is not on the list. */
export function lexiconSixMarkets(id: string, asOf: string,
  entries: readonly LexiconEntry[] = LEXICON_SEED): LexiconVerdict[] {
  const entry = entries.find((e) => e.id === id);
  if (!entry) return [];
  return (["ae", "sa", "kw", "qa", "bh", "om"] as const)
    .map((c) => lexiconAttest(entry, c, asOf));
}
