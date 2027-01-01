// A side that asks again what was answered and also something new is owed
// an answer to the new one, whichever of the two it said first.
import { describe, expect, it } from "vitest";
import {
  marketingTalkDueAt, marketingTalkForced, marketingTalkOpen,
  marketingTalkRefused, marketingTalkRepeats, marketingTalkRule,
  type MarketingTalk, type MarketingTalkMove,
} from "../../src/marketing";

const at = (m: number) => new Date(Date.UTC(2026, 11, 1, 8, m))
  .toISOString();
const took = (m: MarketingTalkMove) => {
  if (!m.ok) throw new Error(m.why);
  return m.talk;
};

/** Ruled on "How warm?", then the asker says `asks`, each at its minute. */
function ruled(...asks: string[]): MarketingTalk {
  let t = marketingTalkForced(marketingTalkOpen({ id: "o1:film",
    client: "demo", channel: "consult", opener: "copywriter",
    to: "graphic-designer", question: "The light is cold." }, at(0)));
  const rule = (words: string, m: number) => {
    t = took(marketingTalkRule(t, t.ruler!, words, at(m)));
  };
  const ask = (words: string, m: number) => {
    t = took(marketingTalkRefused(t, t.asker, words, at(m)));
  };
  rule("Keep it warm.", 1);
  ask("How warm?", 2);
  rule("Warm as bread.", 3);
  asks.forEach((words, i) => ask(words, 10 + i));
  return t;
}

describe("a repeat beside a new question", () => {
  it.each([
    ["repeats, then asks something new", ["How warm?", "How bright?"], 11],
    ["asks something new, then repeats", ["How bright?", "How warm?"], 10],
  ])("%s: the ruler answers the new one", (_, asks, m) => {
    const t = ruled(...asks);
    expect(marketingTalkRepeats(t, t.asker)).toBe(false);
    expect(marketingTalkDueAt(t, t.ruler!)).toBe(at(m));
  });
  it("only repeats: the ruler owes nothing", () => {
    const t = ruled("How warm?");
    expect(marketingTalkRepeats(t, t.asker)).toBe(true);
    expect(marketingTalkDueAt(t, t.ruler!)).toBeUndefined();
  });
});
