// The classifier port: words from outside go in as data with a hash of
// them, a fixed list of questions is put to them, and each answer is
// yes or no with how sure it is. The answer echoes the hash, so an
// answer for another text is known. The words are never returned and
// never become an instruction; the engine reads the answers.
import type { MarketingFlagQuestion } from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
} from "../ports";

/** Why the classifier refused. */
export type MarketingClassifierCode = "unavailable" | "invalid-input";

type R = Promise<MarketingAnswer<{ textHash: string; answers: unknown[] },
  MarketingClassifierCode>>;

/** Puts a fixed list of questions to words from outside. */
export interface MarketingClassifier {
  /** Answers each question about the text; the text is data, and the
   * answer carries `textHash` back. */
  classify(client: string, input: {
    textData: string; textHash: string;
    questions: readonly MarketingFlagQuestion[];
  }): R;
}

/** What a scripted classifier says of a text: answers, or nothing. */
export type MarketingClassifierScript =
  (textData: string) => unknown[] | undefined;

/** How a scripted classifier can be made to misbehave. */
export type MarketingClassifierFault =
  "throw" | "hang" | "wrong-hash" | "extra-key" | "none";

/** A classifier a test can script and break. */
export type MarketingScriptedClassifier = MarketingClassifier & {
  /** True while it is switched off. */
  down: boolean;
  /** How it fails while it answers. */
  fault: MarketingClassifierFault;
  /** How many times it was asked. */
  asked: number;
  /** What it says of a text; a test may change it. */
  script: MarketingClassifierScript;
  /** How long it takes to answer, in milliseconds. */
  delayMs: number;
};

/** Makes a classifier that answers as its script says. */
export function marketingScriptedClassifier(
  script: MarketingClassifierScript = () => undefined,
): MarketingScriptedClassifier {
  const c: MarketingScriptedClassifier = {
    down: false, fault: "none", asked: 0, delayMs: 0, script,
    async classify(_client, input) {
      c.asked += 1;
      if (c.fault === "throw") throw new Error("the classifier broke");
      if (c.delayMs > 0) await new Promise((r) => setTimeout(r, c.delayMs));
      if (c.fault === "hang") return new Promise<never>(() => undefined);
      if (c.down) return marketingRefuse("unavailable", "it is down");
      const answers = c.script(input.textData);
      if (answers === undefined) {
        return marketingRefuse("unavailable", "no answer");
      }
      const out = marketingOk({ answers: structuredClone(answers),
        textHash: c.fault === "wrong-hash" ? "0".repeat(64)
          : input.textHash });
      return (c.fault === "extra-key" ? { ...out, note: "x" } : out) as
        Awaited<R>;
    },
  };
  return c;
}
