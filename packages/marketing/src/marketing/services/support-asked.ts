// The asking of a support seat, shared by the pass and the re-ask.
import {
  MARKETING_TALK_ASKS, marketingEmptyWords,
} from "@payroll/contract";
import type {
  MarketingSupportAsk, MarketingSupportDrafter,
} from "./support-answer";

// marks that turn the reading order; no record takes them
const TURNS = /[\u202a-\u202e\u2066-\u2069]/g;
const BREAKS = /[\s\u0000-\u001f\u007f-\u009f]+/g;

/** A reply on one line, every word kept (4za), and nothing in it that a
 * record refuses: line ends and control marks become one space. */
export const marketingSupportLine = (s: string) =>
  s.replace(TURNS, "").replace(BREAKS, " ").trim();

export const marketingSupportSaid = (d: { en: string; ar: string }) =>
  !marketingEmptyWords(d.en) && !marketingEmptyWords(d.ar);

/** A seat that answers with no words is asked again, three times in
 * all; nothing is drafted for it. */
export async function marketingSupportAsked(draft: MarketingSupportDrafter,
  ask: MarketingSupportAsk) {
  let d = await draft(ask);
  for (let n = 1; n < MARKETING_TALK_ASKS && d.ok
    && !marketingSupportSaid(d); n += 1) {
    d = await draft(ask);
  }
  return d;
}
