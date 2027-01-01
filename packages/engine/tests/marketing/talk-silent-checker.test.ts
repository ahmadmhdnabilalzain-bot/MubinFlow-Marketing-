// Rule (e) (talk-calls.ts): a checker silent four times since its last
// word gives way, and the ruler reads the same work in its place.
import { describe, expect, it } from "vitest";
import * as r from "../../src/marketing";
import { marketingSeatsAbove } from "@payroll/contract";
import { marketingTalkForced } from "../../src/marketing/talk-verdict";

const T0 = Date.parse("2027-01-01T09:00:00.000Z");
const iso = (min: number) => new Date(T0 + min * 60_000).toISOString();
const ASKER = "quality-reviewer", MAKER = "generation-specialist";
const ok = (m: r.MarketingTalkMove) => {
  if (!m.ok) throw new Error(m.why);
  return m.talk;
};

/** A ruling that does not stand, and the maker's new version filed. */
function filed(opener: r.MarketingTalk["asker"] = ASKER,
  to: r.MarketingTalk["to"] = MAKER): r.MarketingTalk {
  let t = marketingTalkForced(r.marketingTalkOpen({ id: "o1:piece",
    client: "demo", channel: "consult", opener, to,
    question: "Too cold." }, iso(0)));
  t = ok(r.marketingTalkRule(t, t.ruler!, "Warm it.", iso(0), false));
  for (const side of [opener, to]) {
    t = ok(r.marketingTalkConfirm(t, side, "I have it.", iso(0)));
  }
  return ok(r.marketingTalkFile(t, "version 2", iso(0)));
}

/** Clock passes every ten minutes; each seat called ends as `end`. */
function run(t: r.MarketingTalk, from: number, to: number,
  end: "silent" | "failed") {
  const calls: string[] = [];
  for (let min = from; min <= to; min += 10) {
    const due = r.marketingTalkWakeAt(t);
    if (due === undefined || due > iso(min)) continue;
    const w = r.marketingTalkWake(t, iso(min));
    t = w.talk;
    for (const who of w.all) {
      calls.push(`${who}@${min}`);
      t = r.marketingTalkCalled(t, who, "yes", iso(min));
      t = r.marketingTalkCallEnded(t, who, end);
    }
  }
  return { t, calls, by: calls.map((c) => c.split("@")[0]) };
}

describe("a silent checker", () => {
  it("gives way to the ruler after its fourth silence", () => {
    const got = run(filed(), 10, 1500, "silent");
    expect(got.by.slice(0, 4)).toEqual([ASKER, ASKER, ASKER, ASKER]);
    expect(got.by[4]).toBe(got.t.ruler);
    expect(got.by.slice(4)).not.toContain(ASKER);
    expect(r.marketingTalkReader(got.t)).toBe(got.t.ruler);
  });
  it("a failed read is no silence", () => {
    const got = run(filed(), 10, 3000, "failed");
    expect(new Set(got.by)).toEqual(new Set([ASKER]));
    expect(got.by.length).toBeGreaterThan(6);
    expect(r.marketingTalkReader(got.t)).toBe(ASKER);
  });
  it("takes the ruler's yes as the checker's, in its own name", () => {
    const { t } = run(filed(), 10, 1500, "silent");
    const done = ok(r.marketingTalkRead(t, t.ruler!, true, "Warm.",
      iso(1510)));
    expect(done.acted).toBe(iso(1510));
    expect(done.turns.at(-1)).toMatchObject({ by: t.ruler, takes: true });
  });
  it("sends a new version to the checker first again", () => {
    const { t } = run(filed(), 10, 1500, "silent");
    const no = ok(r.marketingTalkRead(t, t.ruler!, false, "Still cold.",
      iso(1510)));
    expect(r.marketingTalkUnmet(no)).toBe(1);
    const again = ok(r.marketingTalkFile(no, "version 3", iso(1520)));
    expect(r.marketingTalkReader(again)).toBe(ASKER);
    expect(run(again, 1530, 1900, "silent").by[0]).toBe(ASKER);
  });
  it("the checker cannot be read over while it still speaks", () => {
    expect(r.marketingTalkRead(filed(), "managing-director", true, "Yes.",
      iso(5)).ok).toBe(false);
  });
});

describe("the edges of a silent checker", () => {
  it("lifts a silent reader to the one above, who then reads", () => {
    const start = filed("copywriter", "graphic-designer");
    const first = start.ruler!;
    const got = run(start, 10, 3000, "silent");
    const readers = [...new Set(got.by)];
    const next = marketingSeatsAbove(first)[0]!;
    expect(readers.slice(0, 3)).toEqual(["copywriter", first, next]);
    expect(r.marketingTalkReader(got.t)).toBe(next);
    expect(ok(r.marketingTalkRead(got.t, r.marketingTalkReader(got.t), true,
      "Warm.", iso(3010))).acted).toBeDefined();
  });
  it("where the checker is the ruler, the one above reads", () => {
    const t = { ...filed(), ruler: ASKER } as r.MarketingTalk;
    const got = run(t, 10, 1500, "silent");
    expect(got.by.slice(0, 4)).toEqual([ASKER, ASKER, ASKER, ASKER]);
    expect(got.by[4]).not.toBe(ASKER);
    expect(r.marketingTalkReader(got.t)).not.toBe(ASKER);
    expect(ok(r.marketingTalkRead(got.t, r.marketingTalkReader(got.t), true,
      "Warm.", iso(1510))).acted).toBeDefined();
  });
  it("keeps one answer: the checker's, after the ruler was asked", () => {
    const { t } = run(filed(), 10, 1500, "silent");
    const yes = ok(r.marketingTalkRead(t, ASKER, true, "Warm.", iso(1510)));
    expect(yes.acted).toBe(iso(1510));
    expect(r.marketingTalkRead(yes, t.ruler!, false, "No.", iso(1520)).ok)
      .toBe(false);
    const no = ok(r.marketingTalkRead(t, ASKER, false, "Cold.", iso(1510)));
    expect(r.marketingTalkRead(no, t.ruler!, true, "Fine.", iso(1520)).ok)
      .toBe(false);
    expect(r.marketingTalkReader(no)).toBe(ASKER);
  });
  it("holds one row where the reader is silent and nobody is above", () => {
    const got = run(filed(), 10, 3000, "silent");
    expect(r.marketingTalkReader(got.t)).toBe("managing-director");
    expect(r.marketingTalkNeedsPerson(got.t)).toBe(true);
    expect(r.marketingTalkNeedsPerson(filed())).toBe(false);
    const yes = ok(r.marketingTalkRead(got.t, "managing-director", true,
      "Warm.", iso(3010)));
    expect(r.marketingTalkNeedsPerson(yes)).toBe(false);
  });
  it("with nobody above, the top seat is asked again and a row holds it",
    () => {
      const t = { ...filed(), asker: "managing-director",
        ruler: "managing-director" } as r.MarketingTalk;
      const got = run(t, 10, 3000, "silent");
      expect(new Set(got.by)).toEqual(new Set(["managing-director"]));
      expect(r.marketingTalkNeedsPerson(got.t)).toBe(true);
    });
});

/** `who` called and silent `times` times, with no wake in between. */
function mute(t: r.MarketingTalk, who: r.MarketingTalk["asker"],
  from: number, times = 4) {
  for (let n = 0; n < times; n += 1) {
    t = r.marketingTalkCalled(t, who, "yes", iso(from + n * 10));
    t = r.marketingTalkCallEnded(t, who, "silent");
  }
  return t;
}
const above = (who: r.MarketingTalk["asker"]) =>
  marketingSeatsAbove(who)[0] as r.MarketingTalk["asker"];

describe("the reader goes up with each seat spent", () => {
  it("passes a checker who is also the ruler to the seat above", () => {
    const start = { ...filed(), ruler: ASKER } as r.MarketingTalk;
    expect(r.marketingTalkReader(mute(start, ASKER, 10, 3))).toBe(ASKER);
    const t = mute(start, ASKER, 10);
    expect(r.marketingTalkReader(t)).toBe(above(ASKER));
    expect(r.marketingTalkParties(t).map((p) => p.who))
      .toContain(above(ASKER));
    expect(ok(r.marketingTalkRead(t, above(ASKER), true, "Warm.",
      iso(100))).acted).toBeDefined();
  });
  // the checker sits above the ruler, so going up comes back to it
  it("stops on a seat already passed, and one row holds it", () => {
    const start = { ...filed(), asker: "managing-director",
      ruler: "creative-director" } as r.MarketingTalk;
    const t = mute(mute(start, "managing-director", 10),
      "creative-director", 60);
    expect(r.marketingTalkReader(t)).toBe("creative-director");
    expect(r.marketingTalkNeedsPerson(t)).toBe(true);
  }, 5_000);
  it("passes a silent ruler reading in the place to the next above", () => {
    const start = filed("copywriter", "graphic-designer");
    const first = start.ruler!;
    let t = mute(start, "copywriter", 10);
    expect(r.marketingTalkReader(t)).toBe(first);
    t = mute(t, first, 60);
    expect(r.marketingTalkReader(t)).toBe(above(first));
    expect(r.marketingTalkParties(t).map((p) => p.who))
      .toEqual(expect.arrayContaining([above(first)]));
    expect(r.marketingTalkRead(t, first, true, "Late.", iso(100)).ok)
      .toBe(false);
  });
});
