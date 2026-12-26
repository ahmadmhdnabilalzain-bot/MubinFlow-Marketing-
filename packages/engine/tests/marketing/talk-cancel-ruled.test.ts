// Cancelling a task never lifts "does not stand": only the take-back does.
// Where the work stood, the cancelled task drops the ruling, and the
// opener confirming the cancellation is no order to act on it.
import { describe, expect, it } from "vitest";
import {
  marketingTalkCancel, marketingTalkConfirm, marketingTalkDue,
  marketingTalkOpen, marketingTalkRule, marketingTalkRuleAnswer,
  marketingTalkRuledAgain, marketingTalkWaits,
  type MarketingTalk, type MarketingTalkMove,
} from "../../src/marketing/talks";
import { marketingTalkForced } from "../../src/marketing/talk-verdict";

const AT = "2026-01-01T00:00:00Z";
const ok = (m: MarketingTalkMove): MarketingTalk => {
  if (!m.ok) throw new Error(m.why);
  return m.talk;
};
const ruled = (stands: boolean) => {
  const t = marketingTalkForced(marketingTalkOpen({ id: "t",
    client: "demo-client", channel: "consult", opener: "copywriter",
    to: "marketing-strategist", question: "q" }, AT));
  return ok(marketingTalkRule(t, t.ruler!, "Ruled.", AT, stands));
};

describe("a ruled talk whose task is cancelled", () => {
  it("keeps no verdict where the work stood", () => {
    let t = ok(marketingTalkCancel(ruled(true), "operations-manager",
      "The task is cancelled.", AT));
    expect(t.stands).toBeUndefined();
    expect(marketingTalkWaits(t)).toEqual(["copywriter"]);
    t = ok(marketingTalkConfirm(t, "copywriter", "Understood.", AT));
    expect(marketingTalkDue(t)).toBe(false);
  });
  it("keeps \"does not stand\" through every confirmation", () => {
    let t = ok(marketingTalkCancel(ruled(false), "operations-manager",
      "The task is cancelled.", AT));
    expect(t).toMatchObject({ stands: false });
    for (const who of marketingTalkWaits(t)) {
      t = ok(marketingTalkConfirm(t, who, "Understood.", AT));
    }
    expect(marketingTalkDue(t)).toBe(true);
  });
  it("is not lifted by a later \"stands\" from any mover", () => {
    const t = ruled(false);
    expect(marketingTalkRuleAnswer(t, t.ruler!, "Fine.", AT, true).ok)
      .toBe(false);
    let due = t;
    for (const who of marketingTalkWaits(due)) {
      due = ok(marketingTalkConfirm(due, who, "Understood.", AT));
    }
    expect(marketingTalkRuledAgain(due, due.ruler!, "Fine.", AT, true).ok)
      .toBe(false);
  });
});
