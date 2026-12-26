// One row a held matter: told when an open row stands, reopened when the
// matter stands again, closed by itself when it is over.
import { describe, expect, it } from "vitest";
import { marketingAlarmsToEscalate } from "@payroll/engine/marketing";
import {
  marketingHeldAlarm, marketingHeldOver, marketingMemoryStore,
} from "../../../src/marketing";

const C = "c1";
const AT = "2026-12-20T09:00:00.000Z", LATER = "2026-12-21T09:00:00.000Z";
const world = () => {
  const s = marketingMemoryStore();
  const raise = (why: string, at = AT) =>
    marketingHeldAlarm(s, C, "m1", "the matter", why, at);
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
  it.each(["closed", "answered"])("reopens a %s one", async (how) => {
    const w = world();
    await w.raise("first");
    const got = await w.s.get(C, "alarm", "talk-held/m1");
    if (!got.ok) throw new Error(got.message);
    await w.s.replace(C, "alarm", { ...got.record,
      ...(how === "closed" ? { closedAt: AT } : { answer: {
        by: "account-manager", at: AT, kind: "action", words: "Seen." } }) },
    got.version);
    expect(await w.raise("first", LATER)).toBe(true);
    const [row] = await w.rows();
    // the same matter: its first day and its deadline stand
    expect([row!.closedAt, row!.answer, row!.raisedAt, row!.answerBy])
      .toEqual([undefined, undefined, AT, got.record.answerBy]);
    expect(row!.history).toHaveLength(1);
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
    const told = () => marketingHeldAlarm(w.s, C, "talk T1", "talk T1",
      "silent", AT);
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
