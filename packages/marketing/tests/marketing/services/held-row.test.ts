// One row a held matter: told when an open row stands, reopened when a
// closed one stands again or an answered one changes, closed when over.
// An owed act sleeps a day on its answer.
import { describe, expect, it } from "vitest";
import { marketingAlarmsToEscalate } from "@payroll/engine/marketing";
import {
  marketingHeldAlarm, marketingHeldOver, marketingMemoryStore,
} from "../../../src/marketing";
import type { MarketingTalkSubject } from
  "../../../src/marketing/services/talks-held";

const C = "c1";
const AT = "2026-12-20T09:00:00.000Z", LATER = "2026-12-21T09:00:00.000Z";
const world = () => {
  const s = marketingMemoryStore();
  const raise = (why: string, at = AT) =>
    marketingHeldAlarm(s, C, "m1", "the matter", why, at, "run");
  const rows = async () => {
    const l = await s.list(C, "alarm");
    return l.ok ? l.records.map((x) => x.record) : [];
  };
  return { s, raise, rows };
};

describe("a held matter's row", () => {
  it("brings an open row up to now and keeps the old words", async () => {
    const w = world();
    await w.raise("first");
    expect(await w.raise("second", LATER)).toBe(true);
    const [row] = await w.rows();
    expect([row!.figures, row!.raisedAt]).toEqual(["second", AT]);
    expect(row!.history?.map((h) => h.figures)).toEqual(["first"]);
  });
  it("reopens a closed one", async () => {
    const w = world();
    await w.raise("first");
    const got = await w.s.get(C, "alarm", "talk-held/m1");
    if (!got.ok) throw new Error(got.message);
    await w.s.replace(C, "alarm", { ...got.record, closedAt: AT },
      got.version);
    expect(await w.raise("first", LATER)).toBe(true);
    const [row] = await w.rows();
    // the same matter: its first day and its deadline stand
    expect([row!.closedAt, row!.raisedAt, row!.answerBy])
      .toEqual([undefined, AT, got.record.answerBy]);
    expect(row!.history).toHaveLength(1);
  });
  const answered = async (waitsOn?: "act-owed" | "ads-over-budget",
    words = "Seen.") => {
    const w = world();
    const raise = (why: string, at = AT) => marketingHeldAlarm(w.s, C,
      "m1", "the matter", why, at, undefined, "account-manager", waitsOn);
    await raise("first");
    const got = await w.s.get(C, "alarm", "talk-held/m1");
    if (!got.ok) throw new Error(got.message);
    await w.s.replace(C, "alarm", { ...got.record, answer: {
      by: "account-manager", at: AT, kind: "action", words } },
    got.version);
    const one = async (why: string, at: string) => {
      expect(await raise(why, at)).toBe(true);
      return (await w.rows())[0]!;
    };
    const days = async (why: string) => {
      for (let d = 21; d < 25; d += 1) {
        expect(await raise(why, `2026-12-${d}T09:00:00.000Z`)).toBe(true);
      }
      return (await w.rows())[0]!;
    };
    return { days, raise: one };
  };
  it("leaves a told-once row as left while it says the same",
    async () => {
      const w = await answered();
      expect((await w.days("first")).answer?.words).toBe("Seen.");
    });
  it("opens an answered row on a new matter, with its new words",
    async () => {
      const w = world();
      await w.raise("no key");
      const got = await w.s.get(C, "alarm", "talk-held/m1");
      if (!got.ok) throw new Error(got.message);
      await w.s.replace(C, "alarm", { ...got.record, answer: {
        by: "account-manager", at: AT, kind: "action", words: "Added." } },
      got.version);
      expect(await w.raise("the disk is full",
        "2027-01-08T09:00:00.000Z")).toBe(true);
      const [row] = await w.rows();
      expect([row!.figures, row!.answer, row!.raisedAt])
        .toEqual(["the disk is full", undefined, AT]);
    });
  it.each(["act-owed", "ads-over-budget"] as const)(
    "lets %s sleep a day, then asks once with a new deadline",
    async (kind) => {
      const w = await answered(kind, "Held until Monday.");
      const at = (h: number) =>
        new Date(Date.parse(AT) + h * 3_600_000).toISOString();
      for (const h of [1, 12, 23]) {
        expect((await w.raise("first", at(h))).answer).toBeDefined();
      }
      const open = await w.raise("first", at(24));
      expect([open.answer, open.raisedAt]).toEqual([undefined, AT]);
      expect(open.answerBy > at(24)).toBe(true);
      for (const h of [25, 49, 73]) {
        expect(await w.raise("first", at(h))).toMatchObject(
          { answerBy: open.answerBy, history: open.history });
      }
    });
  it("opens a sleeping act at once when its matter changes", async () => {
    const w = await answered("act-owed");
    const open = await w.raise("second", AT);
    expect([open.answer, open.figures]).toEqual([undefined, "second"]);
    expect(open.history).toHaveLength(1);
  });
  it("goes up again after it was sent up, closed and reopened",
    async () => {
      const w = world();
      await w.raise("first");
      const got = await w.s.get(C, "alarm", "talk-held/m1");
      if (!got.ok) throw new Error(got.message);
      await w.s.replace(C, "alarm", { ...got.record, escalatedAt: AT,
        escalatedTo: "operations-manager", closedAt: AT }, got.version);
      await w.raise("first", LATER);
      const rows = await w.rows();
      expect(marketingAlarmsToEscalate(rows, rows[0]!.answerBy))
        .toHaveLength(1);
      expect(rows[0]!.escalatedTo).toBeUndefined();
    });
  it("adds no line per pass where two reasons take turns", async () => {
    const w = world();
    for (let n = 0; n < 4; n += 1) {
      await w.raise("first");
      await w.raise("second");
    }
    expect((await w.rows())[0]!.history).toHaveLength(2);
  });
  it("leaves an answered hold's row for its shelf to read", async () => {
    const w = world();
    const told = () => marketingHeldAlarm(w.s, C,
      "talk T1" as MarketingTalkSubject, "talk T1", "silent", AT);
    await told();
    const got = await w.s.get(C, "alarm", "talk-held/talk T1");
    if (!got.ok) throw new Error(got.message);
    await w.s.replace(C, "alarm", { ...got.record, answer: {
      by: "account-manager", at: AT, kind: "action", words: "Ask." } },
    got.version);
    expect(await told()).toBe(true);
    expect((await w.rows())[0]!.answer?.words).toBe("Ask.");
  });
  it("is one open row when two raise it at once", async () => {
    const w = world();
    expect(await Promise.all([w.raise("a"), w.raise("b")]))
      .toEqual([true, true]);
    expect(await w.rows()).toHaveLength(1);
  });
  it("closes once when over, answered or not", async () => {
    const w = world();
    await w.raise("first");
    for (let n = 0; n < 2; n += 1) {
      expect(await marketingHeldOver(w.s, C, "m1", "read again", LATER))
        .toBe(true);
    }
    const [row] = await w.rows();
    expect([row!.closedAt, row!.closedWhy]).toEqual([LATER, "read again"]);
    expect(await marketingHeldOver(w.s, C, "none", "x", LATER)).toBe(true);
  });
});
