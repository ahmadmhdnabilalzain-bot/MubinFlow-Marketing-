// A talk that stands as no run of one side's calls leaves it: ruled on
// "How warm?", then its asker asks something new and, with no ruling
// between, the old question again.
import {
  marketingTalkForced, marketingTalkRefused, marketingTalkRule,
  type MarketingTalk, type MarketingTalkMove,
} from "@payroll/engine/marketing";
import { marketingTalkHold }
  from "../../../../engine/src/marketing/talk-asked";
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

/** Ruled, refused by its maker, and ruled again on the asker's question;
 * with `again` false the refusal is the last word and holds the talk. */
export function refusedThenRuled(base: MarketingTalk, again = true):
  MarketingTalk {
  let t = marketingTalkForced(base), m = -60;
  const rule = (words: string) => {
    t = took(marketingTalkRule(t, t.ruler!, words, iso(m += 5)));
  };
  rule("Keep it warm.");
  if (again) {
    t = took(marketingTalkRefused(t, t.asker, "How warm?", iso(m += 5)));
  }
  t = marketingTalkHold(t, t.to, "I cannot work by this.", iso(m += 5));
  if (again) rule("Warm as bread.");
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
