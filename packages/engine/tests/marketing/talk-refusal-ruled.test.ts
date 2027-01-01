// A refusal holds a ruled talk until the manager rules again or a person
// releases it; one said before the last ruling holds nothing.
import { describe, expect, it } from "vitest";
import {
  marketingTalkDueAt, marketingTalkForced,
  marketingTalkOpen, marketingTalkRefused, marketingTalkRetry,
  marketingTalkRule, type MarketingTalk, type MarketingTalkMove,
} from "../../src/marketing";
import { marketingTalkHold, marketingTalkStuck }
  from "../../src/marketing/talk-asked";

const at = (m: number) =>
  new Date(Date.parse("2026-12-01T00:00:00Z") + m * 60_000).toISOString();
const took = (m: MarketingTalkMove) => {
  if (!m.ok) throw new Error(m.why);
  return m.talk;
};
const ruled = (t: MarketingTalk, words: string, m: number) =>
  took(marketingTalkRule(t, t.ruler!, words, at(m)));
const first = () => ruled(marketingTalkForced(marketingTalkOpen({
  id: "talk-1", client: "demo", channel: "consult", opener: "copywriter",
  to: "graphic-designer", question: "The light is cold." }, at(0))),
"Keep it warm.", 1);
const refused = (t: MarketingTalk) =>
  marketingTalkHold(t, t.to, "I cannot work by this.", at(3));
const due = (t: MarketingTalk) =>
  [t.asker, t.to, t.ruler!].map((w) => marketingTalkDueAt(t, w));

describe("a refusal on a ruled talk", () => {
  it("is over once the manager rules again: both are due", () => {
    const asked = took(marketingTalkRefused(first(), "copywriter",
      "How warm?", at(2)));
    const t = ruled(refused(asked), "Warm as bread.", 4);
    expect(due(t).slice(0, 2)).toEqual([at(4), at(4)]);
    expect(marketingTalkStuck(t)).toBe(false);
  });
  it("after the last ruling holds the talk: nobody is due", () => {
    expect(due(refused(first()))).toEqual([undefined, undefined,
      undefined]);
  });
  it("is lifted by a person's release", () => {
    const t = marketingTalkRetry(refused(first()), at(5));
    expect(due(t).slice(0, 2)).toHaveLength(2);
    expect(due(t).slice(0, 2).every((x) => x !== undefined)).toBe(true);
  });
});
