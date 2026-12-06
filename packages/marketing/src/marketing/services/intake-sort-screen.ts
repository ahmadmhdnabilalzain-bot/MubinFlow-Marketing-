// The screen of intake words, made from the flagger's own classifier
// port: the same fixed questions, the same reading of the answers. The
// words are clear only when the answers are usable and every question
// is a plain no; anything else holds them for a person.
import { createHash } from "node:crypto";
import {
  marketingFlagFromAnswers, MARKETING_FLAG_QUESTIONS,
} from "@payroll/engine/marketing";
import type { MarketingClassifier } from "./flagger-classifier";
import type { MarketingIntakeScreen } from "./intake-sort";

/** Makes a screen over the classifier the flagger uses. */
export function marketingScreenFromClassifier(
  classifier: MarketingClassifier,
  options: { minSure?: "medium" | "high"; timeoutMs?: number } = {},
): MarketingIntakeScreen {
  return async (client, text) => {
    const textHash = createHash("sha256").update(text).digest("hex");
    try {
      const r = await Promise.race([
        classifier.classify(client, { textData: text, textHash,
          questions: MARKETING_FLAG_QUESTIONS }),
        new Promise<null>((ok) =>
          setTimeout(() => ok(null), options.timeoutMs ?? 20_000))]);
      if (!r || !r.ok || r.textHash !== textHash) return false;
      const c = marketingFlagFromAnswers({ answers: r.answers,
        minSure: options.minSure ?? "high" });
      return c.ok && c.raises.length === 0 && c.replyClass === "routine";
    } catch {
      return false;
    }
  };
}
