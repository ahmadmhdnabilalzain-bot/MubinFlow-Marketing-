// A task whose seat was not reached uses up no try: it waits queued, and
// the team has one row at the third silence, at once for a refused key.
import { describe, expect, it } from "vitest";
import {
  marketingOrchestrator, marketingRefuse,
} from "../../../src/marketing";
import { CLIENT, PERIOD, askAsClient, m2aRig } from "./m2a-kit";
import { accountFault, noAnswer }
  from "../../../../../tools/lib/seat-silence.mjs";

const ASK = "00000000-0000-4000-8000-0000000000a1";

async function rig() {
  const r = await m2aRig();
  await askAsClient(r, ASK);
  const real = r.ports.runner;
  let fault: Error | undefined = noAnswer("the seat gave no answer");
  const runner = { ...real, run: async (c: string, i: Parameters<
    typeof real.run>[1]) => (fault
    ? Object.defineProperty(marketingRefuse("unavailable", "x"), "cause",
      { value: fault }) : real.run(c, i)) } as typeof real;
  const o = marketingOrchestrator({ ...r.ports, runner },
    { run: r.host.capabilities.run, tools: r.tools, meter: r.meter },
    { owner: "x", parallel: 1 });
  const walk = () => o.runClient({ client: CLIENT, period: PERIOD });
  const list = async <K extends "task" | "agent-run" | "alarm">(k: K) => {
    const l = await r.ports.store.list(CLIENT, k);
    return l.ok ? l.records.map((x) => x.record as never as {
      state?: string; silences?: number; subject?: string;
      closedAt?: string }) : [];
  };
  const rows = async () => (await list("alarm"))
    .filter((a) => a.subject?.startsWith("seat ") && !a.closedAt);
  return { walk, list, rows, set: (f?: Error) => { fault = f; } };
}

describe("a task whose seat is silent", { timeout: 30_000 }, () => {
  it("waits queued, counts no run, and has one row at the third",
    async () => {
      const x = await rig();
      await x.walk();
      await x.walk();
      expect(await x.list("agent-run")).toHaveLength(0);
      expect(await x.rows()).toHaveLength(0);
      await x.walk();
      expect(await x.rows()).toHaveLength(1);
      const t = (await x.list("task")).find((y) => y.silences);
      expect(t).toMatchObject({ state: "queued", silences: 3 });
    });
  it("files the row at once for a refused key, closed by the answer",
    async () => {
      const x = await rig();
      x.set(accountFault("refused"));
      await x.walk();
      expect(await x.rows()).toHaveLength(1);
      x.set(undefined);
      await x.walk();
      expect(await x.rows()).toHaveLength(0);
      expect((await x.list("agent-run")).length).toBeGreaterThan(0);
    });
});
