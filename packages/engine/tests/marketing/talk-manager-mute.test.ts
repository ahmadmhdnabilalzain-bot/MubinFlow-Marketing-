// A silent manager holds back no side that is due: the manager has a clock
// of its own, like any side.
import { describe, expect, it } from "vitest";
import {
  marketingTalkOpen, marketingTalkRefused, marketingTalkRule,
  type MarketingTalk, type MarketingTalkMove,
} from "../../src/marketing/talks";
import {
  marketingTalkForced, marketingTalkUp,
} from "../../src/marketing/talk-verdict";

import { pointedSeats } from "../../../../tools/lib/points-testkit.mjs";

const AT = "2026-01-01T00:00:00.000Z";
const ok = (m: MarketingTalkMove): MarketingTalk => {
  if (!m.ok) throw new Error(m.why);
  return m.talk;
};

describe("a manager that gives no words", () => {
  it("does not stop the other side being asked", async () => {
    const opened = marketingTalkForced(marketingTalkOpen({ id: "t",
      client: "demo-client", channel: "consult", opener: "copywriter",
      to: "marketing-strategist", question: "Which offer?" }, AT));
    const ruled = ok(marketingTalkRule(opened, opened.ruler!,
      "The spring one.", AT));
    const asked = ok(marketingTalkRefused(ruled, ruled.asker,
      "Which spring?", AT));
    const heard: string[] = [];
    await expect(marketingTalkUp(asked, pointedSeats({
      rule: async () => "",
      have: async (who: string) => {
        heard.push(who);
        return { confirmed: true, words: "I have it." };
      },
    } as never), () => AT, async () => undefined))
      .rejects.toThrow(/gave no words/);
    expect(heard).toEqual(["marketing-strategist"]);
  });
});
