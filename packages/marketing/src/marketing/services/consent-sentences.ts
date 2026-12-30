// The sentences the word net stops at. The net holds nothing by itself:
// the second seat is quoted each one and says what it is.
import { marketingNet } from "./consent-words";

export type MarketingSentenceVerdict = { n: number; words: string;
  is: "refusal" | "condition" | "unclear" | "not about it" };

export function marketingAskedSentences(words: string): string[] {
  const all = words.split(/(?<=[.!?؟\n])\s*/u).map((s) => s.trim())
    .filter((s) => s);
  const hit = all.filter(marketingNet);
  // a refusal and what it is about may stand in two sentences
  return hit.length ? hit : marketingNet(words) ? [words] : [];
}

/** The sentences that still hold: any the seat did not call "not about
 * it", one it said nothing of included. */
export const marketingSentencesHeld = (asked: readonly string[],
  got: readonly MarketingSentenceVerdict[] = []): string[] =>
  asked.filter((_, n) => {
    const mine = got.filter((v) => v.n === n);
    return !mine.length || mine.some((v) => v.is !== "not about it");
  });
