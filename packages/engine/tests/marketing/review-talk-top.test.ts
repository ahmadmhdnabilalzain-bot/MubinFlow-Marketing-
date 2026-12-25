// Above the managing director nobody rules: where it is one side of the
// talk, its word ends the matter and the other side still confirms.
import { describe, expect, it } from "vitest";
import {
  marketingTalkAgain, marketingTalkAnswer, marketingTalkConfirm,
  marketingTalkOpen, marketingTalkRule, marketingTalkWaits,
  type MarketingTalk, type MarketingTalkMove,
} from "../../src/marketing/talks";

const MD = "managing-director";
const AT = "2026-12-01T00:00:00Z";
const ok = (m: MarketingTalkMove): MarketingTalk => {
  if (!m.ok) throw new Error(m.why);
  return m.talk;
};

/** Three answers not accepted, then the managing director's ruling. */
function ruledOn(opener: string, to: string): MarketingTalk {
  let t = marketingTalkOpen({ id: "t", client: "demo-bakery",
    channel: "consult", opener, to, question: "Which offer?" }, AT);
  while (t.ruler === undefined) {
    t = ok(marketingTalkAnswer(t, to, "This one.", AT));
    t = ok(marketingTalkAgain(t, opener, "Not yet.", AT));
  }
  return ok(marketingTalkRule(t, MD, "Take the first.", AT));
}

describe("a talk the managing director is part of", () => {
  for (const [opener, to] of [[MD, "copywriter"], ["copywriter", MD]]) {
    const other = opener === MD ? to! : opener!;
    it(`opened by ${opener}: ${other} must still confirm`, () => {
      const t = ruledOn(opener!, to!);
      expect(t.ruler).toBe(MD);
      expect([t.asker, t.to]).toContain(MD);
      expect(t.turns.find((x) => x.kind === "ruling")!.by).toBe(MD);
      expect(t.state).not.toBe("confirmed");
      expect(marketingTalkWaits(t)).toContain(other);
      // where MD opened it, the decision is its own: it confirms nothing
      // of it, and the other side alone does
      const own = marketingTalkConfirm(t, MD, "As I ruled.", AT);
      expect(own.ok).toBe(opener !== MD);
      const mine = own.ok ? own.talk : t;
      expect(mine.state).not.toBe("confirmed");
      expect(marketingTalkWaits(mine)).toEqual([other]);
      expect(ok(marketingTalkConfirm(mine, other, "I have it.", AT)).state)
        .toBe("confirmed");
    });
  }
});
