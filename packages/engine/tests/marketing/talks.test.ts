import { describe, expect, it } from "vitest";
import {
  marketingTalkAgain, marketingTalkAnswer, marketingTalkConfirm,
  marketingTalkOpen, marketingTalkRule, marketingTalkRuler,
  marketingTalkWaits, marketingTalkCancel, marketingTalkActed,
  type MarketingTalk,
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
  it("is not confirmed by marks alone", () => {
    const t = ok(marketingTalkAnswer(open(), "web-developer", "Warm.", AT));
    expect(marketingTalkConfirm(t, "copywriter", " ... ", AT).ok).toBe(false);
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

describe("a talk whose task is cancelled", () => {
  const opened = (channel = "consult") =>
    open({ channel, to: "creative-director" });
  const cancelled = (t: MarketingTalk) => ok(marketingTalkCancel(t,
    "project-manager", "The task was cancelled.", AT));
  const rounds = (t: MarketingTalk, n: number) => {
    for (let k = 0; k < n; k += 1) {
      if (t.state === "open") {
        t = ok(marketingTalkAnswer(t, "creative-director", "No.", AT));
      }
      t = ok(marketingTalkAgain(t, "copywriter", "Still open.", AT));
    }
    return t;
  };

  it("waits for the opener alone and ends on its word", () => {
    const t = cancelled(opened());
    expect(marketingTalkWaits(t)).toEqual(["copywriter"]);
    expect(ok(marketingTalkConfirm(t, "copywriter", "Yes.", AT)).state)
      .toBe("confirmed");
  });
  it("lets an override be opened again after a cancellation", () => {
    const t = cancelled(opened("override"));
    expect(marketingTalkAgain(t, "copywriter", "Again.", AT).ok).toBe(true);
  });
  it("starts a ruled matter afresh", () => {
    const up = rounds(opened(), 3);
    expect(up.ruler).toBeDefined();
    const t = cancelled(ok(marketingTalkRule(up, up.ruler!, "So.", AT)));
    expect(t.ruler).toBeUndefined();
    const again = rounds(t, 3);
    expect(again.ruler).toBeDefined();
    expect(marketingTalkWaits(again)).toEqual([again.ruler]);
    const end = ok(marketingTalkRule(again, again.ruler!, "Then.", AT));
    expect(marketingTalkWaits(end).sort())
      .toEqual(["copywriter", "creative-director"]);
  });
  it("reaches the manager however often it is cancelled", () => {
    let t = opened();
    for (let k = 0; k < 3; k += 1) {
      expect(t.ruler).toBeUndefined();
      t = ok(marketingTalkAgain(cancelled(t), "copywriter", "Again.", AT));
    }
    expect(t.ruler).toBeDefined();
    expect(marketingTalkWaits(t)).toEqual([t.ruler]);
  });
  it("is a fact of the code, and only the seat's own words are a turn",
    () => {
      const said = ok(marketingTalkCancel(opened(), "project-manager",
        "The client withdrew.", AT));
      expect(said.cancelled).toEqual(
        { by: "project-manager", at: AT, after: 1 });
      expect(said.turns.map((x) => x.text).slice(1))
        .toEqual(["The client withdrew."]);
      const silent = ok(marketingTalkCancel(opened(), "project-manager",
        undefined, AT));
      expect(silent.turns).toHaveLength(1);
      expect(marketingTalkWaits(silent)).toEqual(["copywriter"]);
      expect(ok(marketingTalkAgain(silent, "copywriter", "Why?", AT))
        .state).toBe("open");
    });
  it("leaves an ended talk alone", () => {
    const done = ok(marketingTalkConfirm(
      ok(marketingTalkAnswer(opened(), "creative-director", "Yes.", AT)),
      "copywriter", "Good.", AT));
    expect(marketingTalkCancel(done, "project-manager", "x", AT).ok)
      .toBe(false);
  });
});

describe("an act is filed only where a ruling waits for one", () => {
  const done = { ...open(), state: "confirmed" as const, stands: false };
  it("files the event, once", () => {
    const t = ok(marketingTalkActed(done, { event: "version 2 filed" }, AT));
    expect(t.acted).toBe(AT);
    expect(marketingTalkActed(t, { event: "again" }, AT).ok).toBe(false);
  });
  it.each([["no ruling yet", open()],
    ["a ruling that stands", { ...done, stands: true }]])(
    "refuses where there is %s", (_n, t) => {
      expect(marketingTalkActed(t, { event: "x" }, AT).ok).toBe(false);
    });
  it("refuses where nothing says what was done", () => {
    expect(marketingTalkActed(done, {}, AT).ok).toBe(false);
  });
});
