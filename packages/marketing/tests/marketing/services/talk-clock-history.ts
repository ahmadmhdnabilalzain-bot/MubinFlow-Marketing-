// A talk that stands as no run of one side's calls leaves it: ruled on
// "How warm?", then its asker asks something new and, with no ruling
// between, the old question again.
import {
  marketingTalkForced, marketingTalkRefused, marketingTalkRule,
  type MarketingTalk, type MarketingTalkMove,
} from "@payroll/engine/marketing";
import { iso } from "../../../../../tools/lib/talk-clock-kit.mjs";

const took = (m: MarketingTalkMove) => {
  if (!m.ok) throw new Error(m.why);
  return m.talk;
};

export function asksNewThenRepeats(base: MarketingTalk): MarketingTalk {
  let t = marketingTalkForced(base), m = -60;
  const rule = (words: string) => {
    t = took(marketingTalkRule(t, t.ruler!, words, iso(m += 5)));
  };
  const ask = (words: string) => {
    t = took(marketingTalkRefused(t, t.asker, words, iso(m += 5)));
  };
  rule("Keep it warm.");
  ask("How warm?");
  rule("Warm as bread.");
  ask("How bright?");
  ask("How warm?");
  return t;
}

/** `base` answered, read by the seat above, and then gone up to it: its
 * reading is on file as a call it has answered. */
export function readerBecomesRuler(base: MarketingTalk): MarketingTalk {
  const up = marketingTalkForced(base);
  const turns: MarketingTalk["turns"] = [...up.turns!, { by: up.to,
    kind: "answer", text: "Warmed already.", at: iso(-5) }];
  return { ...up, state: "answered", answer: "Warmed already.",
    answeredAt: iso(-5), turns,
    calls: [{ by: up.ruler!, at: iso(-4), what: "yes",
      seen: turns.length, n: 1, end: "answered" }] };
}
