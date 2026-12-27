// One standing matter is one row, however often it fails: an answer buys one
// try, and if that fails the same row opens again with how often it was
// answered and the newest reason. Never a second row.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingMemoryStore, marketingRound,
} from "@payroll/marketing/marketing";
import { carried, holdRun } from "../src/order-held";
import type { OrderRecord } from "../src/order-kind";
import type { JobEnv } from "../src/jobs";

const C = "demo-bakery";
const at = (day: number) => `2027-01-${String(day).padStart(2, "0")}`
  + "T09:00:00.000Z";

function world() {
  const store = marketingMemoryStore();
  const e = { host: { ports: { store } } } as unknown as JobEnv;
  const rec: Pick<OrderRecord, "held"> = {};
  const hold = (day: number, why: string) => holdRun(e, C, "o1", rec,
    { ok: false, code: "held", message: "", held: [{ order: "o1",
      matter: "picture/hero", why, at: at(day) }] }, at(day));
  const rows = async () => {
    const l = await store.list(C, "alarm");
    return l.ok ? l.records.map((x) => x.record) : [];
  };
  const goOn = async (day: number) => {
    const [row] = await rows();
    expect(await marketingAnswerAlarm(store, C, "talk-held", row!.subject,
      at(day), "account-manager", { kind: "action", words: "Go on.",
        // the round of the row as it is read
        goOn: true, round: marketingRound(row!) })).toEqual({ ok: true });
    await carried(e, C, rec, at(day), async () => undefined,
      async () => undefined);
  };
  const holdOf = (day: number, matters: string[], why = "silent") =>
    holdRun(e, C, "o1", rec, { ok: false, code: "held", message: "",
      held: matters.map((matter) => ({ order: "o1", matter, why,
        at: at(day) })) }, at(day));
  return { hold, holdOf, rows, goOn, rec };
}

describe("a matter that keeps failing", () => {
  it("stays one row over many answers, counted", async () => {
    const w = world();
    await w.hold(1, "the maker is silent");
    for (let n = 1; n <= 4; n++) {
      await w.goOn(n * 3);
      await w.hold(n * 3 + 1, `still silent, try ${n}`);
    }
    const [row, ...more] = await w.rows();
    expect(more).toEqual([]);
    expect([row!.answer, row!.closedAt]).toEqual([undefined, undefined]);
    expect(row!.figures).toContain("still silent, try 4");
    expect(row!.figures).toContain("Answered 4 times");
  });

  it("stays one row where the note was lost between tries", async () => {
    const w = world();
    await w.hold(1, "the maker is silent");
    for (let n = 1; n <= 3; n++) {
      delete w.rec.held;
      await w.hold(n * 3 + 1, "the maker is silent");
    }
    expect(await w.rows()).toHaveLength(1);
  });

  it("counts from nothing once the step has passed", async () => {
    const w = world();
    await w.hold(1, "the maker is silent");
    for (let n = 1; n <= 3; n++) {
      await w.goOn(n * 3);
      await w.hold(n * 3 + 1, "silent");
    }
    await w.goOn(14);
    await w.holdOf(15, []);
    await w.hold(25, "a new fault");
    const open = (await w.rows()).filter((a) => !a.closedAt);
    expect(open.map((a) => a.figures)).toEqual(["job o1: a new fault"]);
    expect(await w.rows()).toHaveLength(2);
  });

  it("never shares a row between two matters that begin alike",
    async () => {
      const w = world();
      await w.holdOf(1, ["picture/hero", "picture/hero big"]);
      delete w.rec.held;
      await w.holdOf(2, ["picture/hero big"]);
      await w.holdOf(3, ["picture/hero", "picture/hero big"]);
      expect(new Set(w.rec.held!.map((h) => h.alarm)).size).toBe(2);
      for (const h of w.rec.held!) {
        const row = (await w.rows()).find((a) => a.subject === h.alarm);
        expect(row!.matter).toBe(h.matter);
      }
    });
});
