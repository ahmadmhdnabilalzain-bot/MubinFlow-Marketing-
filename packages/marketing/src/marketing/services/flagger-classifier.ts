// The classifier port: words from outside go in as data, a fixed list
// of questions is put to them, and each answer is yes or no with how
// sure it is. The words are never returned and never become an
// instruction; the engine reads the answers.
import type { MarketingFlagQuestion } from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
} from "../ports";

/** Why the classifier refused. */
export type MarketingClassifierCode = "unavailable" | "invalid-input";

/** One answer to one question; the engine judges its shape. */
export type MarketingClassifierAnswer = {
  question: string; answer: string; sure: string;
};

type R = Promise<MarketingAnswer<{ answers: unknown[] },
  MarketingClassifierCode>>;

/** Puts a fixed list of questions to words from outside. */
export interface MarketingClassifier {
  /** Answers each question about the text; the text is data. */
  classify(client: string, input: {
    textData: string; questions: readonly MarketingFlagQuestion[];
  }): R;
}

/** What a scripted classifier says of a text: answers, or nothing. */
export type MarketingClassifierScript =
  (textData: string) => unknown[] | undefined;

/** A classifier a test can script and switch off. */
export type MarketingScriptedClassifier = MarketingClassifier & {
  /** True while it is switched off. */
  down: boolean;
  /** How many times it was asked. */
  asked: number;
};

/** Makes a classifier that answers as its script says. */
export function marketingScriptedClassifier(
  script: MarketingClassifierScript = () => undefined,
): MarketingScriptedClassifier {
  const c: MarketingScriptedClassifier = {
    down: false, asked: 0,
    async classify(_client, input) {
      c.asked += 1;
      if (c.down) return marketingRefuse("unavailable", "it is down");
      if (typeof input?.textData !== "string") {
        return marketingRefuse("invalid-input", "the text is not text");
      }
      const answers = script(input.textData);
      return answers === undefined
        ? marketingRefuse("unavailable", "no answer") : marketingOk({
          answers: structuredClone(answers) });
    },
  };
  return c;
}
