// A cancelled task drops the ruling its talk had, and with it the word on
// whether the work stands: the opener confirming the cancellation is
// neither both sides' yes to that ruling nor an order to act on it.
import { describe, expect, it } from "vitest";
import {
  marketingTalkCancel, marketingTalkConfirm, marketingTalkDue,
  marketingTalkOpen, marketingTalkRule, marketingTalkWaits,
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
  it.each([true, false])("keeps no verdict (stands %s)", (stands) => {
    let t = ok(marketingTalkCancel(ruled(stands), "operations-manager",
      "The task is cancelled.", AT));
    expect(t.stands).toBeUndefined();
    expect(marketingTalkWaits(t)).toEqual(["copywriter"]);
    t = ok(marketingTalkConfirm(t, "copywriter", "Understood.", AT));
    expect(marketingTalkDue(t)).toBe(false);
  });
});
