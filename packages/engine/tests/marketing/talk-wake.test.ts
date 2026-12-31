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
import {
  marketingTalkCalled, marketingTalkCallEnded, marketingTalkParties,
} from "../../src/marketing/talk-calls";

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
/** The call of `who` on file at minute `min`, as the one way files it. */
const rung = (t: MarketingTalk, who: string, min: number) =>
  marketingTalkCalled(t, who as never,
    who === t.ruler ? "ruling" : "yes", at(min));
/** One asking of `who` at `min` that brought no words. */
const quiet = (t: MarketingTalk, who: string, min: number) =>
  marketingTalkUnheard(rung(t, who, min), who, at(min));
/** `who` asked, one a pass, until not called again: at 0, 10 and 60. */
const hushed = (t: MarketingTalk, who: string) =>
  [0, 10, 60].reduce((out, min) => quiet(out, who, min), t);
const to = "marketing-strategist";
const marketingTalkWake = (t: MarketingTalk, when: string) =>
  wake(t, when).talk;

describe("a talk held by silence", () => {
  it("is due at once, and after a silence in ten minutes", () => {
    expect(marketingTalkWakeAt(open())).toBe(at(0));
    expect(marketingTalkWakeAt(quiet(open(), to, 1))).toBe(at(11));
  });
  it("is due 10 minutes, an hour, six hours after the first asking, then "
    + "every further six, for ever", () => {
    let t = quiet(open(), to, 0);
    for (const due of [10, 60, 360, 720, 1080, 1440, 1800, 2160]) {
      expect(marketingTalkWakeAt(t)).toBe(at(due));
      t = marketingTalkWake(t, at(due));
      expect(marketingTalkSilent(t, to)).toBe(false);
      // one asking per wake: after the third silence each holds it again
      t = quiet(t, to, due);
      expect(marketingTalkSilent(t, to)).toBe(due >= 60);
    }
    expect(marketingTalkWaits(t)).toEqual([to]);
  });
  it("asks once for the times missed, and counts from that asking", () => {
    let t = marketingTalkWake(quiet(open(), to, 0), at(800));
    t = quiet(t, to, 800);
    expect(marketingTalkWakeAt(t)).toBe(at(850));
  });
  it("wakes the silent side only, and is no retry", () => {
    let t = ok(marketingTalkAnswer(open(), to, "warm", at(0)));
    t = marketingTalkForced(t);
    t = ok(marketingTalkRule(t, t.ruler!, "Go warm.", at(0)));
    t = ok(marketingTalkConfirm(t, "copywriter", "I go warm.", at(0)));
    t = hushed(t, to);
    const woke = marketingTalkWake(t, at(360));
    expect(woke.turns.slice(t.turns.length)).toEqual([{ by: to,
      kind: "event", text: `${to} is asked again`, at: at(360),
      reasked: true }]);
    expect(marketingTalkRetries(woke)).toBe(0);
    expect(marketingTalkBookkeeping(woke.turns.at(-1)!)).toBe(true);
    expect(MarketingConsult.safeParse({ ...woke, askerTask: "a",
      consultTask: "b" }).success).toBe(true);
    expect(marketingTalkWaits(woke)).toEqual([to]);
  });
  it("wakes both silent sides at their time, and names them",
    () => {
      let t = ok(marketingTalkAnswer(open(), to, "warm", at(0)));
      t = marketingTalkForced(t);
      t = ok(marketingTalkRule(t, t.ruler!, "Go warm.", at(0)));
      t = quiet(quiet(t, to, 0), "copywriter", 0);
      const order = marketingTalkWaits(t);
      const first = wake(t, at(10));
      expect([...first.all].sort()).toEqual([...order].sort());
      const asked = order.reduce((u, who) => quiet(u, who, 10), first.talk);
      expect(marketingTalkWakeAt(asked)).toBe(at(60));
      // a side not yet asked is due, and nothing is noted of it
      expect(wake(open(), at(10)))
        .toEqual({ talk: open(), who: to, all: [to] });
    });
  it("wakes the maker who says nothing on a ruling not yet acted on", () => {
    let t = marketingTalkForced(open());
    t = ok(marketingTalkRule(t, t.ruler!, "Stop it.", at(0), false));
    t = ok(marketingTalkConfirm(t, "copywriter", "I see.", at(0)));
    t = ok(marketingTalkConfirm(t, to, "I see.", at(0)));
    expect(marketingTalkDue(t)).toBe(true);
    t = quiet(t, to, 0);
    expect(wake(t, at(10)).who).toBe(to);
  });
  it("asks again a gap later where the asking was lost", () => {
    // the run stopped with the call on file and nothing of it answered
    const lost = rung(marketingTalkWake(quiet(open(), to, 0), at(10)),
      to, 10);
    expect(marketingTalkWakeAt(lost)).toBe(at(60));
    expect(wake(lost, at(60)).who).toBe(to);
    const heard = ok(marketingTalkAnswer(lost, to, "warm", at(11)));
    expect(marketingTalkParties(heard))
      .toEqual([{ who: "copywriter", due: at(11) }]);
  });
  it("counts afresh once the seat has spoken", () => {
    let t = marketingTalkWake(quiet(open(), to, 0), at(10));
    t = ok(marketingTalkAnswer(rung(t, to, 10), to, "warm", at(11)));
    t = marketingTalkCallEnded(t, to as never, "answered");
    t = ok(marketingTalkAgain(t, "copywriter", "why?", at(12)));
    expect(marketingTalkSilent(marketingTalkUnheard(t, to, at(13)), to))
      .toBe(false);
    expect(marketingTalkWakeAt(quiet(t, to, 13))).toBe(at(23));
  });
  it("wakes a seat held for saying nothing, one asking, never one "
    + "that said no", async () => {
    const asks: number[] = [];
    const run = (t: MarketingTalk, when: string) => marketingTalkAsked(t,
      to, "its word on the new work", when, () => undefined,
      async () => { asks.push(1); return ""; }, (x) => x !== "");
    let was = open();
    for (const min of [0, 10, 60]) was = (await run(was, at(min))).t;
    let t = marketingTalkHold(was, to, "said nothing", at(60),
      { silent: true });
    expect([asks.length, marketingTalkStuck(t)]).toEqual([3, true]);
    expect(marketingTalkWakeAt(t)).toBe(at(360));
    t = marketingTalkWake(t, at(360));
    expect(marketingTalkStuck(t)).toBe(false);
    expect((await run(t, at(360))).got).toBeNull();
    expect(asks.length).toBe(4);
    const refused = marketingTalkHold(hushed(open(), to), to,
      "No: not on the record.", at(60));
    expect(marketingTalkWakeAt(refused)).toBeUndefined();
    expect(wake(refused, at(999)).who).toBeUndefined();
  });
  it("passes a manager silent four times to the one above, and stays at "
    + "the top", () => {
    // two seats of one director: the director rules, one below the top
    let t = marketingTalkForced(open("graphic-designer"));
    let who: string = t.ruler!;
    expect(who).toBe("creative-director");
    let min = 0;
    const seen = [who];
    t = quiet(t, who, min);
    let silences = 1;
    for (let n = 0; n < 30; n += 1) {
      min = (Date.parse(marketingTalkWakeAt(t)!) - Date.parse(at(0))) / 6e4;
      t = marketingTalkWake(t, at(min));
      who = t.ruler!;
      if (seen.at(-1) !== who) {
        expect(marketingSeatsAbove(seen.at(-1)!)[0]).toBe(who);
        expect(silences).toBe(4);
        seen.push(who);
        silences = 0;
      }
      expect(marketingTalkWaits(t)).toEqual([who]);
      t = quiet(t, who, min);
      silences += 1;
    }
    expect(seen.length).toBeGreaterThan(1);
    expect(who).toBe("managing-director");
    expect(marketingTalkWakeAt(t)).toBe(at(min + 360));
  });
  it("wakes a manager who never says whether the work stands", () => {
    let t = marketingTalkForced(open());
    const by = t.ruler!;
    const vague = (u: MarketingTalk, min: number) => marketingTalkCallEnded(
      marketingTalkVague(rung(u, by, min), by, at(min)), by, "silent");
    for (const min of [0, 10]) t = vague(t, min);
    expect(marketingTalkUnclear(t, by)).toBe(true);
    expect(marketingTalkWakeAt(t)).toBe(at(60));
    t = marketingTalkWake(t, at(60));
    expect(marketingTalkUnclear(t, by)).toBe(false);
    expect(marketingTalkUnclear(vague(t, 60), by)).toBe(true);
  });
});
