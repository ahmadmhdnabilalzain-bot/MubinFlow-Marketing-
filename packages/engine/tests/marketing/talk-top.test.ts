import { describe, expect, it } from "vitest";
import {
  marketingTalkAgain, marketingTalkAnswer, marketingTalkConfirm,
  marketingTalkOpen, marketingTalkRule, marketingTalkWaits,
  type MarketingTalk, type MarketingTalkMove,
} from "../../src/marketing/talks";

const AT = "2026-01-01T00:00:00Z";
const ok = (m: MarketingTalkMove): MarketingTalk => {
  if (!m.ok) throw new Error(m.why);
  return m.talk;
};

describe("a talk the managing director opened", () => {
  it("is never confirmed by the one who decided it", () => {
    let t = marketingTalkOpen({ id: "t", client: "c",
      channel: "build-compare", opener: "managing-director",
      to: "creative-director", question: "q" }, AT);
    for (let n = 0; n < 3; n += 1) {
      t = ok(marketingTalkAnswer(t, "creative-director", `a${n}`, AT));
      t = ok(marketingTalkAgain(t, "managing-director", `no ${n}`, AT));
    }
    t = ok(marketingTalkRule(t, "managing-director", "My decision.", AT));
    expect(marketingTalkWaits(t)).toEqual(["creative-director"]);
    expect(marketingTalkConfirm(t, "managing-director", "Yes.", AT).ok)
      .toBe(false);
    t = ok(marketingTalkConfirm(t, "creative-director", "I have it.", AT));
    expect(t.state).toBe("confirmed");
  });
});
