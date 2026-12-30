// What was paid for is on the books whatever cannot be read, and nothing
// is bought a second time: the run and its cost are written first, only
// the task is held, and no run starts while its talks cannot be read.
import { beforeEach, describe, expect, it } from "vitest";
import { MarketingOperatorSettings } from "@payroll/contract";
import {
  marketingFixture, marketingMeter,
} from "../../../src/marketing";
import { marketingUnreadForget }
  from "../../../src/marketing/services/talks-read";
import { CLIENT, m2aRig, PERIOD } from "./m2a-kit";
import { heldRows, unreadable } from "./unread-kit";

beforeEach(marketingUnreadForget);

/** A rig whose talk list can be cut, with its runs counted. */
async function rig(cutAfterRun: boolean) {
  const r = await m2aRig();
  const ports = r.ports as any;
  const good = ports.store;
  const state = { down: !cutAfterRun, runs: [] as string[] };
  const wrap = (s: any): any => ({ ...s,
    list: (c: string, k: string, f?: unknown) =>
      k === "consult" && state.down
        ? Promise.resolve({ ok: false, code: "transaction-failed",
          message: "down" }) : s.list(c, k, f),
    ...(s.transaction ? { transaction: (c: string, step: any) =>
      s.transaction(c, (tx: any) => step(wrap(tx))) } : {}) });
  ports.store = wrap(good);
  const run = ports.runner.run.bind(ports.runner);
  ports.runner.run = async (c: string, i: { task: { id: string } }) => {
    state.runs.push(i.task.id);
    const out = await run(c, i);
    if (cutAfterRun) state.down = true;
    return out;
  };
  const walk = () => r.make().runClient({ client: CLIENT, period: PERIOD });
  const kept = async () => {
    const l = await good.list(CLIENT, "agent-run");
    return l.records.map((x: any) => x.record);
  };
  const costs = async () =>
    (await good.list(CLIENT, "cost-entry")).records.length;
  return { r, good, state, walk, kept, costs };
}

describe("talks unreadable before any run", () => {
  it("buys nothing over six passes and has one row", async () => {
    const x = await rig(false);
    for (let n = 0; n < 6; n += 1) await x.walk();
    expect(x.state.runs).toEqual([]);
    expect(await heldRows(x.good, CLIENT)).toHaveLength(1);
  });
});

describe("talks that stop answering during a paid run", () => {
  it("books each run once and buys none again", async () => {
    const x = await rig(true);
    await x.walk();
    const bought = x.state.runs.length;
    expect(bought).toBeGreaterThan(0);
    expect(await x.kept()).toHaveLength(bought);
    expect(await x.costs()).toBe(bought);
    for (let n = 0; n < 6; n += 1) await x.walk();
    expect(x.state.runs).toHaveLength(bought);
    expect(await x.kept()).toHaveLength(bought);
  });
  it("finishes the kept runs once the talks answer again", async () => {
    const x = await rig(true);
    await x.walk();
    const first = [...x.state.runs];
    x.state.down = false;
    x.r.ports.runner.run = (async () => {
      throw new Error("nothing is bought here");
    }) as never;
    const done = (await x.kept()).filter((k: any) => k.state === "done")
      .map((k: any) => k.task);
    expect(done.length).toBeGreaterThan(0);
    await x.walk();
    for (const id of first) {
      const t = await x.good.get(CLIENT, "task", id);
      expect(t.record.blockedNote ?? "").not.toContain("run kept");
      if (done.includes(id)) expect(t.record.state).toBe("done");
    }
  });
});

describe("a paid run's cost over unread tasks", () => {
  it("is booked all the same", async () => {
    const r = await m2aRig();
    const id = "00000000-0000-4000-8000-000000000001";
    const made = await r.ports.store.create(CLIENT, "agent-run", { id,
      client: CLIENT, task: id, agent: "copywriter", model: "m",
      state: "done", usage: { inputTokens: 0, outputTokens: 0,
        cachedTokens: 0 }, actualCost: 1000,
      startedAt: "2026-12-06T09:00:00Z",
      endedAt: "2026-12-06T09:00:00Z" });
    expect(made.ok).toBe(true);
    // no budget, order or scope names a period: the tasks are asked
    const bare = { ...r.ports.store, list: (c: string, k: any, f: any) =>
      ["period-budget", "signup-order", "scope"].includes(k)
        ? Promise.resolve({ ok: true, records: [] })
        : r.ports.store.list(c, k, f) };
    const store = unreadable(bare, "task", Infinity, "refused", "list");
    const settings = MarketingOperatorSettings.parse(
      marketingFixture("operator-settings"));
    const c = await marketingMeter({ ...r.ports, store },
      async () => settings).recordCost({ client: CLIENT,
      provider: "claude", cost: 1000,
      source: { type: "run", id }, agent: "copywriter" });
    expect(c.ok, c.ok ? "" : c.message).toBe(true);
  });
});
