// One standing matter is one row, however often it fails: an answer buys one
// try, and if that fails the same row opens again with how often it was
// answered and the newest reason. Never a second row.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingMemoryStore,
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
        goOn: true })).toEqual({ ok: true });
    await carried(e, C, rec, at(day), async () => undefined,
      async () => undefined);
  };
  return { hold, rows, goOn, rec };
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
});
