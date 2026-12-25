import { describe, expect, it } from "vitest";
import {
  marketingTalkAgain, marketingTalkAnswer, marketingTalkConfirm,
  marketingTalkOpen, marketingTalkRule, marketingTalkRuler,
  marketingTalkWaits,
} from "../../src/marketing/talks";

const AT = "2026-12-25T10:00:00Z";
const open = (over: object = {}) => marketingTalkOpen({ id: "t1",
  client: "c1", channel: "consult", opener: "copywriter",
  to: "web-developer", question: "Which tone?", ...over }, AT);
type Out = ReturnType<typeof marketingTalkAnswer>;
const ok = (r: Out) => {
  if (!r.ok) throw new Error(r.why);
  return r.talk;
};

describe("a talk ends only when its opener confirms", () => {
  it("stays unconfirmed after the answer and waits on the opener", () => {
    const t = ok(marketingTalkAnswer(open(), "web-developer", "Warm.", AT));
    expect(t.state).toBe("answered");
    expect(marketingTalkWaits(t)).toEqual(["copywriter"]);
    const c = ok(marketingTalkConfirm(t, "copywriter", "I go warm.", AT));
    expect(c.state).toBe("confirmed");
    expect(marketingTalkWaits(c)).toEqual([]);
  });
  it("cannot be confirmed before an answer", () => {
    expect(marketingTalkConfirm(open(), "copywriter", "ok", AT).ok)
      .toBe(false);
  });
  it("lets nobody confirm or answer for another", () => {
    expect(marketingTalkAnswer(open(), "copywriter", "x", AT).ok)
      .toBe(false);
    const t = ok(marketingTalkAnswer(open(), "web-developer", "x", AT));
    for (const by of ["web-developer", "creative-director"]) {
      expect(marketingTalkConfirm(t, by, "ok", AT).ok).toBe(false);
      expect(marketingTalkAgain(t, by, "no", AT).ok).toBe(false);
    }
  });
  it("goes up after three rounds, and the ruling cannot be refused", () => {
    let t = open();
    for (let n = 0; n < 3; n += 1) {
      t = ok(marketingTalkAnswer(t, "web-developer", `a${n}`, AT));
      t = ok(marketingTalkAgain(t, "copywriter", `no ${n}`, AT));
    }
    expect(t.ruler).toBe(marketingTalkRuler("copywriter", "web-developer"));
    expect(marketingTalkWaits(t)).toEqual([t.ruler]);
    t = ok(marketingTalkRule(t, t.ruler!, "Do A.", AT));
    expect(marketingTalkWaits(t).sort())
      .toEqual(["copywriter", "web-developer"]);
    expect(marketingTalkAgain(t, "copywriter", "no", AT).ok).toBe(false);
    t = ok(marketingTalkConfirm(t, "copywriter", "Have it.", AT));
    expect(t.state).toBe("answered");
    t = ok(marketingTalkConfirm(t, "web-developer", "Have it.", AT));
    expect(t.state).toBe("confirmed");
  });
  it("names a ruler that is an agent above both, never a person", () => {
    expect(marketingTalkRuler("copywriter", "web-developer"))
      .not.toBe("person");
    expect(marketingTalkRuler("managing-director", "copywriter"))
      .toBe("managing-director");
  });
});

// Random orders of moves, seeded: whoever waits can always move, and
// the walk always reaches confirmed. No two talks deadlock.
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("every walk of moves ends confirmed", () => {
  it("holds for 300 seeds with two agents waiting on each other", () => {
    for (let seed = 1; seed <= 300; seed += 1) {
      const next = rng(seed);
      let talks = [open(), open({ id: "t2", opener: "web-developer",
        to: "copywriter" })];
      let steps = 0;
      while (talks.some((t) => t.state !== "confirmed")) {
        const live = talks.filter((t) => t.state !== "confirmed");
        const t = live[Math.floor(next() * live.length)]!;
        const who = marketingTalkWaits(t);
        expect(who.length, `stuck, seed ${seed}`).toBeGreaterThan(0);
        const by = who[Math.floor(next() * who.length)]!;
        const moves = [
          () => marketingTalkAnswer(t, by, "a", AT),
          () => marketingTalkConfirm(t, by, "c", AT),
          () => marketingTalkAgain(t, by, "g", AT),
          () => marketingTalkRule(t, by, "r", AT),
        ].map((m) => m()).filter((r) => r.ok);
        expect(moves.length, `no move, seed ${seed}`).toBeGreaterThan(0);
        const m = moves[Math.floor(next() * moves.length)]!;
        talks = talks.map((x) => (x.id === t.id && m.ok ? m.talk : x));
        expect(++steps, `loops, seed ${seed}`).toBeLessThan(60);
      }
    }
  });
});
