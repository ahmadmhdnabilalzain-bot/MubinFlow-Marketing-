// A council member on Gemini, through the owner's relay (the relay
// holds the key; none is read or sent here). One call a question, made
// by `geminiReview`, metered under the council's job by the usage
// gateway: a call past the job's cap is refused before it is sent.
import type {
  MarketingCouncilAnswer, MarketingCouncilAsk, MarketingCouncilMember,
} from "@payroll/marketing/marketing";
import { withUsage } from "../../../tools/lib/usage.mjs";
import {
  GEMINI_REVIEW_MODEL, geminiReview,
} from "./gemini-review";
import type { Http } from "./types";

export type MarketingGeminiMemberConfig = {
  id: string; http: Http; relay: string; job: string;
  /** Ask again once on a 5xx (the council's way). A run that keeps its
   * own count of failures turns it off, so every failure is seen. */
  retry5xx?: boolean;
};

/** The Gemini member. `ask` throws with the provider's words when the
 * call does not give an answer. */
export function marketingGeminiCouncilMember(
  c: MarketingGeminiMemberConfig): MarketingCouncilMember {
  return {
    id: c.id, vendor: "google", model: GEMINI_REVIEW_MODEL,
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
      // any call: the council cannot sit on a provider's slow minute.
      if (!r.ok && c.retry5xx !== false && /HTTP 5\d\d/.test(r.message)
        && !a.signal.aborted) {
        r = await call();
      }
      if (!r.ok) throw new Error(r.message);
      return { text: r.text, costUsd: r.costUsd };
    },
  };
}
