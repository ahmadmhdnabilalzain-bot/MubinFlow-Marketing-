// A council member on Gemini, through the owner's relay (the relay
// holds the key; none is read or sent here). One call a question, made
// by `geminiReview`, metered under the council's job by the usage
// gateway: a call past the job's cap is refused before it is sent.
import type {
  MarketingCouncilAnswer, MarketingCouncilAsk, MarketingCouncilMember,
} from "@payroll/marketing/marketing";
import { withUsage } from "../../../tools/lib/usage.mjs";
import limits from "../../../org/gemini-limits.json" with { type: "json" };
import {
  GEMINI_REVIEW_MODEL, GEMINI_REVIEW_PRICES, geminiReview,
} from "./gemini-review";
import type { Http } from "./types";

export type MarketingGeminiMemberConfig = {
  id: string; http: Http; relay: string; job: string;
};

/** The most a call of this phase may write (org/gemini-limits.json). */
const perPhase: Record<string, { maxOutputTokens: number }> =
  limits.councilCeilings.perPhase;
const outLimit = (phase: string) => perPhase[phase]?.maxOutputTokens
  ?? limits.maxOutputTokens;

/** The Gemini member. `ask` throws with the provider's words when the
 * call does not give an answer. */
export function marketingGeminiCouncilMember(
  c: MarketingGeminiMemberConfig): MarketingCouncilMember {
  return {
    id: c.id, vendor: "google", model: GEMINI_REVIEW_MODEL,
    /** The whole prompt (four characters a token, as the meter holds
     * it) and the phase's measured output ceiling, at the call's price.
     * A retry is a slip the council counts, not part of an ask. */
    worstAskUsd: (phase, chars) => (Math.ceil(chars / 4)
      * (GEMINI_REVIEW_PRICES.rows[`${GEMINI_REVIEW_MODEL}:in`]?.micros ?? 0)
      + outLimit(phase) * (GEMINI_REVIEW_PRICES.rows[
        `${GEMINI_REVIEW_MODEL}:out`]?.micros ?? 0)) / 1e6,
    async ask(a: MarketingCouncilAsk): Promise<MarketingCouncilAnswer> {
      if (a.signal.aborted) throw new Error("the council ran out of time");
      const call = () => withUsage({ job: c.job, step: "council",
        role: "creative-director" }, () => geminiReview(
        { http: c.http, key: "", relay: c.relay },
        { phase: a.phase, system: a.system, task: a.prompt,
          ...(a.maxOutputTokens === undefined ? {}
            : { maxOutputTokens: a.maxOutputTokens }) }));
      let r = await call();
      // A gateway timeout (HTTP 5xx) is asked again once, metered like
      // any call, if the council's failure budget lets it (a slip).
      if (!r.ok && /HTTP 5\d\d/.test(r.message) && !a.signal.aborted
        && a.retry?.() === true) {
        r = await call();
      }
      if (!r.ok) throw new Error(r.message);
      return { text: r.text, costUsd: r.costUsd };
    },
  };
}
