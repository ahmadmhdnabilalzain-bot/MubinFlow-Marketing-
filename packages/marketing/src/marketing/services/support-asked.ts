// The asking of a support seat, shared by the pass and the re-ask.
import { MARKETING_TALK_ASKS, marketingShowsInternals }
  from "@payroll/contract";
import type {
  MarketingSupportAsk, MarketingSupportDrafter,
} from "./support-answer";

/** A reply on one line, every word kept (4za). */
export const marketingSupportLine = (s: string) =>
  s.replace(/\s+/g, " ").trim();

export const marketingSupportSaid = (d: { en: string; ar: string }) =>
  marketingSupportLine(d.en) !== "" && marketingSupportLine(d.ar) !== ""
  // words that show our workings are not an answer
  && !marketingShowsInternals(`${d.en}\n${d.ar}`);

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
