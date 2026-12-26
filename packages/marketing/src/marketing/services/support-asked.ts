// The asking of a support seat, shared by the pass and the re-ask.
import { MARKETING_TALK_ASKS, marketingSpoken } from "@payroll/contract";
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
  marketingSpoken(d.en) && marketingSpoken(d.ar);

/** A seat that answers with no words is asked again, three times in
 * all; a call that fails or throws is one failed answer. */
export async function marketingSupportAsked(draft: MarketingSupportDrafter,
  ask: MarketingSupportAsk, asks: number = MARKETING_TALK_ASKS) {
  const once = async () => {
    try {
      return await draft(ask);
    } catch (e) {
      return { ok: false as const, message: String(e), code: undefined };
    }
  };
  let d = await once();
  for (let n = 1; n < asks && d.ok
    && !marketingSupportSaid(d); n += 1) {
    d = await once();
  }
  return d;
}
