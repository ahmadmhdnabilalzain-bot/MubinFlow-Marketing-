// Every opening tells the operator again; one opening is told once,
// however many ticks see it.
import { describe, expect, it } from "vitest";
import { marketingOrchestrator } from "../../../src/marketing";
import { marketingKeyedId } from "../../../src/marketing/services/common";
import {
  marketingRunStarted,
} from "../../../src/marketing/services/orchestrator-keep";
import {
  marketingStepPaid,
} from "../../../src/marketing/services/orchestrator-run";
import {
  marketingSetTask,
} from "../../../src/marketing/services/orchestrator-tasks";
import { CLIENT, PERIOD, m2aRig, scriptOf } from "./m2a-kit";

type Rig = Awaited<ReturnType<typeof m2aRig>>;
const go = (r: Rig, o = {}) =>
  r.make(o).runClient({ client: CLIENT, period: PERIOD });
const ticks = async (r: Rig, o = {}, n = 10) => {
  for (let i = 0; i < n; i += 1) await go(r, o);
};
/** The operator's items on `ref`. */
async function told(r: Rig, ref: string) {
  const box = await r.ports.notify.list(CLIENT, { kind: "operator" });
  if (!box.ok) throw new Error(box.message);
  return box.items.filter((i) => i.refersTo.includes(ref)).length;
}
const tasks = async (r: Rig) => {
  const t = await r.ports.store.list(CLIENT, "task");
  if (!t.ok) throw new Error(t.message);
  return t.records.map((x) => x.record);
};

describe("a failed task", () => {
  it("is told on each failure, once each", async () => {
    let broken = true;
    const r = await m2aRig({ script: (t) =>
      broken ? undefined : scriptOf(t) });
    await go(r, { retries: 0 });
    const [failed] = (await tasks(r)).filter((t) => t.state !== "done");
    expect(failed).toBeDefined();
    const id = failed!.id;
    await ticks(r, { retries: 0 });
    const first = await told(r, id);
    expect(first).toBeGreaterThan(0);
    await ticks(r, { retries: 0 });
    expect(await told(r, id)).toBe(first);
    await marketingSetTask(r.ports.store, CLIENT, id, "queued");
    await ticks(r, { retries: 1 });
    expect(await told(r, id)).toBe(2 * first);
  }, 60_000);
});

describe("the bound on runs", () => {
  it("is told once a hit and again on the next hit", async () => {
    const r = await m2aRig();
    const ref = marketingKeyedId("bound", CLIENT, PERIOD);
    await ticks(r, { maxRuns: 2 });
    expect(await told(r, ref)).toBe(1);
    await ticks(r, { maxRuns: 4 });
    expect(await told(r, ref)).toBe(2);
  }, 120_000);
});

describe("facts that cannot be read", () => {
  it("are told once an outage and again on the next", async () => {
    let broken = false;
    const r = await m2aRig();
    const real = r.ports.store;
    const store = new Proxy(real, { get: (t: any, k) => k === "get"
      ? async (c: string, what: string, key: string) =>
        broken && what === "switch"
          ? { ok: false, code: "not-found", message: "gone" }
          : t.get(c, what, key) : t[k] });
    let minute = 0;
    const clock = { ...r.ports.clock, now: async () => ({ ok: true,
      instant: new Date(Date.UTC(2026, 11, 6, 9, minute += 1))
        .toISOString() }) };
    const o = marketingOrchestrator({ ...r.ports, store, clock } as never,
      { run: r.host.capabilities.run, tools: r.tools, meter: r.meter });
    const tick = () => o.runClient({ client: CLIENT, period: PERIOD });
    const ten = async () => {
      for (let i = 0; i < 10; i += 1) await tick();
    };
    const ref = marketingKeyedId("facts", CLIENT, PERIOD);
    broken = true;
    await ten();
    expect(await told(r, ref)).toBe(1);
    broken = false;
    await tick();
    broken = true;
    await ten();
    expect(await told(r, ref)).toBe(2);
  }, 60_000);
});

describe("an unpaid step", () => {
  it("is told once, and again when it is unpaid again", async () => {
    const r = await m2aRig();
    await go(r, { maxRuns: 1 });
    const [task] = await tasks(r);
    const no = { maySpend: async () => ({ ok: false, why: "unpaid" }) };
    const walk = () => ({ skipped: false, ran: [], stopped: [],
      waiting: [], boundReached: false });
    const ask = (at: string) => marketingStepPaid(r.ports, no as never,
      task!, PERIOD, walk(), at);
    for (let i = 0; i < 10; i += 1) await ask(`2026-12-06T0${i}:00:00Z`);
    expect(await told(r, task!.id)).toBe(1);
    await marketingSetTask(r.ports.store, CLIENT, task!.id, "queued");
    await ask("2026-12-07T00:00:00Z");
    expect(await told(r, task!.id)).toBe(2);
  }, 60_000);
});

describe("a start that is not kept", () => {
  it("is told again after runs have been kept", async () => {
    const r = await m2aRig();
    await go(r, { maxRuns: 1 });
    const [task] = await tasks(r);
    const ports = { ...r.ports, store: { ...r.ports.store,
      create: async () => ({ ok: false, code: "unavailable",
        message: "down" }) } } as never;
    const id = task!.id;
    const before = await told(r, id);
    await marketingRunStarted(ports, task!);
    await marketingRunStarted(ports, task!);
    expect(await told(r, id) - before).toBe(1);
    const runs = await r.ports.store.list(CLIENT, "agent-run",
      (x) => x.task === id);
    if (!runs.ok) throw new Error(runs.message);
    await r.ports.store.create(CLIENT, "agent-run",
      { ...runs.records[0]!.record, id: marketingKeyedId("run", id, "x") });
    await marketingRunStarted(ports, task!);
    expect(await told(r, id) - before).toBe(2);
  }, 60_000);
});
