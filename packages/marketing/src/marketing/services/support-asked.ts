// The asking of a support seat, shared by the pass and the re-ask.
import { marketingShowsInternals, marketingSpoken }
  from "@payroll/contract";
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
  marketingSpoken(d.en) && marketingSpoken(d.ar)
  // words that show our workings are not an answer
  && !marketingShowsInternals(`${d.en}\n${d.ar}`);

/** One asking; one that throws is a failed answer like any other. */
export async function marketingSupportAsked(draft: MarketingSupportDrafter,
  ask: MarketingSupportAsk) {
  try {
    return await draft(ask);
  } catch (e) {
    return { ok: false as const, message: String(e), code: undefined };
  }
}
