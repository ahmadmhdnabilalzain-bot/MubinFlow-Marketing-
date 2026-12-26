// The books of paid runs: a cost or a run that cannot be written is
// booked later, once; a start with no result is never bought again by
// itself, and its row's answer allows exactly one more take.
import { beforeEach, describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from "../../../src/marketing";
import { marketingUnreadForget }
  from "../../../src/marketing/services/talks-read";
import { CLIENT, m2aRig, PERIOD } from "./m2a-kit";

beforeEach(marketingUnreadForget);

/** A rig whose writes of one collection can be cut, runs counted. */
async function rig() {
  const r = await m2aRig();
  const ports = r.ports as any;
  const good = ports.store;
  // `idle`: the run is paid and files nothing, so its step stays open
  const state = { cut: [] as string[], runs: [] as string[],
    idle: false };
  const no = Promise.resolve({ ok: false, code: "transaction-failed",
    message: "down" });
  const wrap = (s: any): any => ({ ...s,
    create: (c: string, k: string, v: unknown) =>
      state.cut.includes(`create ${k}`) ? no : s.create(c, k, v),
    replace: (c: string, k: string, v: unknown, n: number) =>
      state.cut.includes(`replace ${k}`) ? no : s.replace(c, k, v, n),
    get: (c: string, k: string, key: string) =>
      state.cut.includes(`get ${k}`) ? no : s.get(c, k, key),
    ...(s.transaction ? { transaction: (c: string, step: any) =>
      s.transaction(c, (tx: any) => step(wrap(tx))) } : {}) });
  ports.store = wrap(good);
  const run = ports.runner.run.bind(ports.runner);
  ports.runner.run = async (c: string, i: any) => {
    state.runs.push(i.task.id);
    const out = await run(c, state.idle
      ? { ...i, tools: { call: async () => ({ ok: true }) } } : i);
    return out.ok ? { ...out, run: { ...out.run, actualCost: 1000 } }
      : out;
  };
  const walk = () => r.make().runClient({ client: CLIENT, period: PERIOD });
  const all = async (k: string) =>
    (await good.list(CLIENT, k)).records.map((x: any) => x.record);
  return { r, good, state, walk, all };
}
type Rig = Awaited<ReturnType<typeof rig>>;

/** Every run bought is on file with exactly one cost. */
async function booked(x: Rig) {
  const runs = (await x.all("agent-run")).filter((k: any) =>
    k.model !== "none");
  const costs = await x.all("cost-entry");
  expect(runs).toHaveLength(x.state.runs.length);
  expect(costs).toHaveLength(x.state.runs.length);
  expect(new Set(costs.map((c: any) => c.source.id)).size)
    .toBe(costs.length);
}
const rows = async (x: Rig) => (await x.all("alarm")).filter((a: any) =>
  a.subject.startsWith("run ") && !a.closedAt);

describe.each([["the cost cannot be written", "create cost-entry"],
  ["the run cannot be written", "create agent-run"],
  ["the run cannot be read for its cost", "get agent-run"]])(
  "%s", (_n, cut) => {
    it("is booked later, once, and nothing is bought again", async () => {
      const x = await rig();
      x.state.cut = [cut];
      await x.walk();
      const first = [...x.state.runs];
      expect(first.length).toBeGreaterThan(0);
      for (let n = 0; n < 3; n += 1) await x.walk();
      expect(new Set(x.state.runs).size).toBe(x.state.runs.length);
      x.state.cut = [];
      await x.walk();
      expect(new Set(x.state.runs).size).toBe(x.state.runs.length);
      await booked(x);
      expect(await x.all("run-start")).toEqual([]);
    });
  });

describe("a result that never reaches the file", () => {
  const lost = async () => {
    const x = await rig();
    x.state.cut = ["create agent-run", "replace run-start"];
    x.state.idle = true;
    await x.walk();
    const first = [...x.state.runs];
    x.state.cut = [];
    for (let n = 0; n < 6; n += 1) await x.walk();
    return { x, first };
  };
  it("holds its step only, with one row, and buys it never", async () => {
    const { x, first } = await lost();
    for (const id of first) {
      expect(x.state.runs.filter((t) => t === id)).toHaveLength(1);
    }
    expect(await rows(x)).toHaveLength(first.length);
  });
  it("is bought once more on a person's answer", async () => {
    const { x, first } = await lost();
    const [row] = await rows(x);
    expect(await marketingAnswerAlarm(x.good, CLIENT, "talk-held",
      row.subject, "2026-12-06T10:00:00.000Z", "account-manager",
      { kind: "action", words: "Make it again." })).toBeTruthy();
    for (let n = 0; n < 3; n += 1) await x.walk();
    const id = row.subject.slice(4);
    expect(x.state.runs.filter((t) => t === id)).toHaveLength(2);
    expect(first).toContain(id);
  });
});
