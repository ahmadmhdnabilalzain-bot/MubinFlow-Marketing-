// A stuck order's row follows its reason: a changed reason is a new row,
// an answered one comes back a day later, and it closes when the order
// moves on. Driven through waitLasts, the door the order loop uses.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingMemoryStore,
} from "@payroll/marketing/marketing";
import { unstuck, waitLasts } from "../src/order-stuck";
import { memoryRecords } from "../src/records";

const C = "demo";
const at = (hours: number) =>
  new Date(Date.parse("2026-01-05T00:00:00.000Z") + hours * 3_600_000)
    .toISOString();

function rig() {
  const store = marketingMemoryStore();
  const e = { records: memoryRecords(), host: { ports: { store } } };
  const pass = (hours: number, why: string) => waitLasts(e as never, {
    client: C, order: "o1", why, at: at(hours), way: "Mend it.",
    st: { step: "copy", done: false } as never });
  const rows = async () => {
    const l = await store.list(C, "alarm");
    return l.ok ? l.records.map((r) => r.record) : [];
  };
  const open = async () => (await rows())
    .filter((r) => !r.closedAt && !r.answer);
  const answer = async (hours: number) => {
    for (const r of await open()) {
      await marketingAnswerAlarm(store, C, r.kind, r.subject, at(hours),
        "account-manager", { kind: "reason", words: "seen" });
    }
  };
  return { e, pass, rows, open, answer };
}

describe("a stuck order", () => {
  it("is told again when its reason changes after an answer", async () => {
    const r = rig();
    await r.pass(0, "missing-tool: no key");
    await r.pass(2, "missing-tool: no key");
    await r.answer(3);
    await r.pass(4, "missing-tool: the disk is full");
    const open = await r.open();
    expect(open).toHaveLength(1);
    expect(open[0]!.figures).toContain("the disk is full");
    expect(await r.rows()).toHaveLength(2);
  });

  it("comes back a day after an answer while the reason stands",
    async () => {
      const r = rig();
      await r.pass(0, "missing-tool: no key");
      await r.pass(2, "missing-tool: no key");
      await r.answer(3);
      await r.pass(10, "missing-tool: no key");
      expect(await r.open()).toHaveLength(0);
      await r.pass(28, "missing-tool: no key");
      expect(await r.open()).toHaveLength(1);
      expect(await r.rows()).toHaveLength(1);
    });

  it("keeps one row when only a number in the reason moves", async () => {
    const r = rig();
    await r.pass(0, "missing-tool: retry 1");
    await r.pass(2, "missing-tool: retry 1");
    await r.pass(3, "missing-tool: retry 2");
    expect(await r.rows()).toHaveLength(1);
  });

  it("shows the figures as they stand now, on its one row", async () => {
    const r = rig();
    await r.pass(0, "missing-money: AED 500 is not paid");
    await r.pass(2, "missing-money: AED 500 is not paid");
    await r.pass(3, "missing-money: AED 5000 is not paid");
    await r.pass(30, "missing-money: AED 5000 is not paid");
    expect(await r.rows()).toHaveLength(1);
    expect((await r.rows())[0]!.figures).toContain("AED 5000");
  });

  it("keeps an answer for its day though the figure moves", async () => {
    const r = rig();
    await r.pass(0, "missing-money: AED 500 is not paid");
    await r.pass(2, "missing-money: AED 500 is not paid");
    await r.answer(3);
    await r.pass(4, "missing-money: AED 5000 is not paid");
    expect(await r.open()).toHaveLength(0);
    await r.pass(28, "missing-money: AED 5000 is not paid");
    expect((await r.open())[0]!.figures).toContain("AED 5000");
  });

  it("closes its row when the order moves on", async () => {
    const r = rig();
    await r.pass(0, "missing-tool: no key");
    await r.pass(2, "missing-tool: no key");
    await unstuck(r.e as never, C, "o1", at(3));
    expect(await r.open()).toHaveLength(0);
    expect((await r.rows())[0]!.closedAt).toBeDefined();
  });

  it("is still told when the run died between row and note", async () => {
    const r = rig();
    await r.pass(0, "missing-tool: no key");
    const put = r.e.records.put.bind(r.e.records);
    r.e.records.put = async () => { throw new Error("killed"); };
    await r.pass(2, "missing-tool: no key");
    r.e.records.put = put;
    await r.pass(3, "missing-tool: no key");
    expect(await r.open()).toHaveLength(1);
    expect(await r.rows()).toHaveLength(1);
  });
});
