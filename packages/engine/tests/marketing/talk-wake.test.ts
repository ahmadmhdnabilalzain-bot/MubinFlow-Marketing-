// A talk held by silence comes back by itself: due at 10 minutes, one
// hour, then every six hours; one asking of the silent side per wake; a
// silent manager gives way to the manager above; no count ends it.
import { MarketingConsult, marketingSeatsAbove } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import {
  marketingTalkAgain, marketingTalkAnswer, marketingTalkBookkeeping,
  marketingTalkConfirm, marketingTalkDue, marketingTalkOpen,
  marketingTalkRetries, marketingTalkRule, marketingTalkSilent,
  marketingTalkUnclear, marketingTalkUnheard, marketingTalkVague,
  marketingTalkWaits, type MarketingTalk, type MarketingTalkMove,
} from "../../src/marketing/talks";
import {
  marketingTalkAsked, marketingTalkHold, marketingTalkStuck,
} from "../../src/marketing/talk-asked";
import { marketingTalkForced } from "../../src/marketing/talk-verdict";
import {
  marketingTalkWake as wake, marketingTalkWakeAt,
} from "../../src/marketing/talk-wake";

const at = (min: number) => new Date(Date.UTC(2026, 0, 1, 0, min))
  .toISOString();
const ok = (m: MarketingTalkMove): MarketingTalk => {
  if (!m.ok) throw new Error(m.why);
  return m.talk;
};
const open = (other = "marketing-strategist") =>
  marketingTalkOpen({ id: "t", client: "demo-client",
  channel: "consult", opener: "copywriter", to: other,
  question: "q" }, at(0));
/** `who` asked until not called again, all at minute `min`. */
function hushed(t: MarketingTalk, who: string, min: number) {
  let out = t;
  while (!marketingTalkSilent(out, who)) {
    out = marketingTalkUnheard(out, who, at(min));
  }
  return out;
}
const to = "marketing-strategist";
const marketingTalkWake = (t: MarketingTalk, when: string) =>
  wake(t, when).talk;

describe("a talk held by silence", () => {
  it("is not due while nobody is silent", () => {
    expect(marketingTalkWakeAt(open())).toBeUndefined();
    expect(marketingTalkWakeAt(marketingTalkUnheard(open(), to, at(1))))
      .toBeUndefined();
  });
  it("is due 10 minutes after the hold, then an hour and every six "
    + "hours after the last asking, for ever", () => {
    let t = hushed(open(), to, 0);
    let due = 10;
    for (const next of [60, 360, 360, 360, 360, 360, 360, 360]) {
      expect(marketingTalkWakeAt(t)).toBe(at(due));
      t = marketingTalkWake(t, at(due + 5));
      expect(marketingTalkSilent(t, to)).toBe(false);
      expect(marketingTalkWakeAt(t)).toBeUndefined();
      // one asking per wake: the next silence holds it again
      t = marketingTalkUnheard(t, to, at(due + 6));
      expect(marketingTalkSilent(t, to)).toBe(true);
      due += 6 + next;
    }
    expect(marketingTalkWaits(t)).toEqual([to]);
  });
  it("wakes the silent side only, and is no retry", () => {
    let t = ok(marketingTalkAnswer(open(), to, "warm", at(0)));
    t = marketingTalkForced(t);
    t = ok(marketingTalkRule(t, t.ruler!, "Go warm.", at(0)));
    t = ok(marketingTalkConfirm(t, "copywriter", "I go warm.", at(0)));
    t = hushed(t, to, 0);
    const woke = marketingTalkWake(t, at(10));
    expect(woke.turns.slice(t.turns.length)).toEqual([{ by: to,
      kind: "event", text: `${to} is asked again`, at: at(10),
      reasked: true }]);
    expect(marketingTalkRetries(woke)).toBe(0);
    expect(marketingTalkBookkeeping(woke.turns.at(-1)!)).toBe(true);
    expect(MarketingConsult.safeParse({ ...woke, askerTask: "a",
      consultTask: "b" }).success).toBe(true);
    expect(marketingTalkWaits(woke)).toEqual([to]);
  });
  it("wakes one seat a time, the earliest due, and names it", () => {
    let t = ok(marketingTalkAnswer(open(), to, "warm", at(0)));
    t = marketingTalkForced(t);
    t = ok(marketingTalkRule(t, t.ruler!, "Go warm.", at(0)));
    const ruled = t;
    t = hushed(hushed(t, "copywriter", 5), to, 0);
    const first = wake(t, at(10));
    expect(first.who).toBe(to);
    expect(marketingTalkSilent(first.talk, "copywriter")).toBe(true);
    expect(marketingTalkWakeAt(first.talk)).toBe(at(15));
    expect(wake(first.talk, at(15)).who).toBe("copywriter");
    // both due at one minute: the first in the order waited for
    const both = hushed(hushed(ruled, to, 0), "copywriter", 0);
    expect(wake(both, at(10)).who).toBe(marketingTalkWaits(both)[0]);
    expect(wake(open(), at(10))).toEqual({ talk: open(), who: undefined });
  });
  it("wakes the maker who says nothing on a ruling not yet acted on", () => {
    let t = marketingTalkForced(open());
    t = ok(marketingTalkRule(t, t.ruler!, "Stop it.", at(0), false));
    t = ok(marketingTalkConfirm(t, "copywriter", "I see.", at(0)));
    t = ok(marketingTalkConfirm(t, to, "I see.", at(0)));
    expect(marketingTalkDue(t)).toBe(true);
    t = hushed(t, to, 0);
    expect(wake(t, at(10)).who).toBe(to);
  });
  it("counts afresh once the seat has spoken", () => {
    let t = marketingTalkWake(hushed(open(), to, 0), at(10));
    t = ok(marketingTalkAnswer(t, to, "warm", at(11)));
    t = ok(marketingTalkAgain(t, "copywriter", "why?", at(12)));
    expect(marketingTalkSilent(marketingTalkUnheard(t, to, at(13)), to))
      .toBe(false);
    expect(marketingTalkWakeAt(hushed(t, to, 13))).toBe(at(23));
  });
  it("wakes a seat held for saying nothing, one asking, never one "
    + "that said no", async () => {
    const asks: number[] = [];
    const run = (t: MarketingTalk, when: string) => marketingTalkAsked(t,
      to, "its word on the new work", when, () => undefined,
      async () => { asks.push(1); return ""; }, (x) => x !== "");
    const first = await run(open(), at(0));
    let t = marketingTalkHold(first.t, to, "said nothing", at(0),
      { silent: true });
    expect([asks.length, marketingTalkStuck(t)]).toEqual([3, true]);
    expect(marketingTalkWakeAt(t)).toBe(at(10));
    t = marketingTalkWake(t, at(10));
    expect(marketingTalkStuck(t)).toBe(false);
    expect((await run(t, at(10))).got).toBeNull();
    expect(asks.length).toBe(4);
    const refused = marketingTalkHold(hushed(open(), to, 0), to,
      "No: not on the record.", at(0));
    expect(marketingTalkWakeAt(refused)).toBeUndefined();
    expect(wake(refused, at(999)).who).toBeUndefined();
  });
  it("passes a manager silent after three wakes to the one above, and "
    + "stays at the top", () => {
    // two seats of one director: the director rules, one below the top
    let t = marketingTalkForced(open("graphic-designer"));
    let who: string = t.ruler!;
    expect(who).toBe("creative-director");
    let min = 0;
    const seen = [who];
    t = hushed(t, who, min);
    for (let n = 0; n < 30; n += 1) {
      min += 360;
      t = marketingTalkWake(t, at(min));
      who = t.ruler!;
      if (seen.at(-1) !== who) {
        expect(marketingSeatsAbove(seen.at(-1)!)[0]).toBe(who);
        seen.push(who);
      }
      expect(marketingTalkWaits(t)).toEqual([who]);
      expect(marketingTalkSilent(t, who)).toBe(false);
      t = marketingTalkUnheard(t, who, at(min));
    }
    expect(seen.length).toBeGreaterThan(1);
    expect(who).toBe("managing-director");
    expect(marketingTalkWakeAt(t)).toBe(at(min + 360));
  });
  it("wakes a manager who never says whether the work stands", () => {
    let t = marketingTalkForced(open());
    const by = t.ruler!;
    while (!marketingTalkUnclear(t, by)) {
      t = marketingTalkVague(t, by, at(0));
    }
    expect(marketingTalkWakeAt(t)).toBe(at(10));
    t = marketingTalkWake(t, at(10));
    expect(marketingTalkUnclear(t, by)).toBe(false);
    expect(marketingTalkUnclear(marketingTalkVague(t, by, at(11)), by))
      .toBe(true);
  });
});
