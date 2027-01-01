// A start is its order's own: no start moves when another order is added
// or closed, and a closed order stays closed.
import { describe, expect, it } from "vitest";
import { marketingEnsureTask }
  from "../../../src/marketing/services/orchestrator-tasks";
import { marketingClientOrders, marketingClosedAt }
  from "../../../src/marketing/services/client-orders";
import { CAL, closed, J, job, NOW, opened, rig, START, stepsOf }
  from "./order-starts-kit";
import type { M2aRig } from "./m2a-kit";

const ids = async (r: M2aRig) => {
  const l = await r.ports.store.list(r.client, "task",
    (t) => t.artifact === CAL);
  return Object.fromEntries((l as never as { records: { record: any }[] })
    .records.map((x) => [x.record.jobNumber, x.record.id]));
};

describe("a start filed without the job in its id", () => {
  it("is kept", async () => {
    const r = await rig(1, "organic-social", false);
    await job(r, 2, "order-1");
    const got = await stepsOf(r, CAL, []);
    const old = { ...START(CAL)[0]!, order: J(2) } as never;
    await marketingEnsureTask(r.ports.store, r.client, old, got.v, NOW);
    const before = await ids(r);
    expect(await opened(r, 2)).toEqual([J(2)]);
    expect(await ids(r)).toEqual(before);
  });
});

describe("a start filed before tasks carried a job", () => {
  it("counts for the one order: no second is queued", async () => {
    const r = await rig(1);
    await opened(r, 1);
    const got: any = await r.ports.store.list(r.client, "task",
      (t) => t.artifact === CAL);
    // as filed then: no job in its id, none on the task
    const { jobNumber: _j, ...task } = got.records[0].record;
    const { marketingTaskId } = await import(
      "../../../src/marketing/services/orchestrator-todo");
    const old = { ...task, state: "done", id: marketingTaskId(r.client,
      { ...START(CAL)[0]!, version: 1 } as never) };
    const fresh = await rig(1);
    expect((await fresh.ports.store.create(fresh.client, "task",
      old as never)).ok).toBe(true);
    await opened(fresh, 2);
    const l: any = await fresh.ports.store.list(fresh.client, "task",
      (t) => t.artifact === CAL);
    expect(l.records.map((x: any) => x.record.id)).toEqual([old.id]);
  });
});

describe("a job numbered a thousand or more", () => {
  it("has a version of its own, from its whole number", async () => {
    const r = await rig(1, "organic-social", false);
    const w = await r.ports.store.create(r.client, "job", { client:
      r.client, number: "C-0001-J1000", n: 1000, kind: "website",
      title: "Order", order: "order-1",
      openedBy: { kind: "system", id: "test" },
      openedAt: "2026-12-01T00:00:00Z" } as never);
    expect(w.ok).toBe(true);
    const got = await stepsOf(r, CAL, START(CAL));
    expect(got.mine.map((s) => s.version)).toEqual([99901]);
  });
});

describe("a closed job", () => {
  it("stays closed when a note is written later", async () => {
    const r = await rig(1);
    await closed(r, 1);
    const w = await r.ports.store.create(r.client, "job-history", { client:
      r.client, jobNumber: J(1), seq: 2, at: "2027-03-01T00:00:00Z",
      by: { kind: "system", id: "test" }, kind: "follow-up",
      what: "asked how it goes" } as never);
    expect(w.ok).toBe(true);
    expect(await opened(r, 1)).toEqual([]);
    const [order] = await marketingClientOrders(r.ports.store, r.client);
    expect(order!.to).toBe("2026-12-06");
  });

  it("is open again only after a new opening", () => {
    const e = (seq: number, kind: string) => ({ seq, kind, at: `${seq}` });
    expect(marketingClosedAt([e(2, "closed"), e(3, "follow-up")])).toBe("2");
    expect(marketingClosedAt([e(2, "closed"), e(3, "opened")]))
      .toBeUndefined();
  });
});

describe("a row that a paid order waits for its job", () => {
  it("closes when the job is there", async () => {
    const r = await rig(1, "organic-social", false);
    await opened(r, 1);
    await job(r, 2, "order-1");
    await opened(r, 1);
    const l: any = await r.ports.store.list(r.client, "alarm", (a) =>
      a.subject.startsWith("order start content-calendar "));
    expect(l.records.map((x: any) => x.record.closedAt !== undefined))
      .toEqual([true]);
  });
});
