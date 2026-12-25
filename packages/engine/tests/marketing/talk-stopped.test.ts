// A ruling that stops the work: nothing was acted, so it is never filed
// as `acted`; the talk says when the work stopped instead.
import { MarketingConsult } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import {
  marketingTalkActed, marketingTalkConfirm, marketingTalkDue,
  marketingTalkOpen, marketingTalkRule, marketingTalkStopped,
  type MarketingTalk, type MarketingTalkMove,
} from "../../src/marketing";

const AT = "2026-12-25T10:00:00.000Z";
const must = (m: MarketingTalkMove) => {
  if (!m.ok) throw new Error(m.why);
  return m.talk;
};

function ruledAgainst(): MarketingTalk {
  let t: MarketingTalk = { ...marketingTalkOpen({ id: "t1", client: "demo-co",
    channel: "consult", opener: "account-manager",
    to: "copywriter", question: "Is this line true?" }, AT),
  ruler: "managing-director" };
  t = must(marketingTalkRule(t, "managing-director", "Stop the work.", AT,
    false));
  for (const who of ["copywriter", "account-manager"]) {
    t = must(marketingTalkConfirm(t, who, "I have it.", AT));
  }
  return t;
}

describe("a ruling that stops the work", () => {
  it("is due until stopped, and is never acted", () => {
    const t = ruledAgainst();
    expect(marketingTalkDue(t)).toBe(true);
    const s = must(marketingTalkStopped(t, AT));
    expect(s.acted).toBeUndefined();
    expect(s.stopped).toBe(AT);
    expect(marketingTalkDue(s)).toBe(false);
    expect(s.turns!.at(-1)).toMatchObject({ by: "copywriter",
      kind: "event" });
    const { group: _g, ...rec } = s as MarketingTalk & { group?: string };
    expect(MarketingConsult.safeParse(rec).error?.issues).toBeUndefined();
  });

  it("stops once, and nothing is acted after it", () => {
    const s = must(marketingTalkStopped(ruledAgainst(), AT));
    expect(marketingTalkStopped(s, AT).ok).toBe(false);
    expect(marketingTalkActed(s, { event: "x" }, AT).ok).toBe(false);
  });
});
