// A task whose run ends while a talk on it is not confirmed does not end:
// no run is bought to wait, the seat that owes the word gives it on a
// talk task, and the work task ends by itself once both sides confirmed.
import { describe, expect, it } from "vitest";
import { marketingExecuteStep }
  from "../../../src/marketing/services/orchestrator-run";
import { marketingTalksTakeUp }
  from "../../../src/marketing/services/talks-take-up";
import { CLIENT, m2aRig } from "./m2a-kit";
import { answer, asked, close, talkOf, type Rig } from "./talk-kit";

const AT = "2026-12-06T09:00:00.000Z";
const walk = () => ({ skipped: false, ran: [], stopped: [], waiting: [],
  boundReached: false });

async function owing() {
  const r = await m2aRig() as unknown as Rig & { meter: unknown };
  const q = await asked(r);
  let runs = 0;
  const task = async (id = q.h.task.id) => {
    const t = await r.ports.store.get(CLIENT, "task", id);
    if (!t.ok) throw new Error(t.message);
    return t.record;
  };
  await answer(r, q.id, "marketing-strategist", "Warm.");
  /** One run of the work task whose seat says nothing. */
  const run = async () => {
    const t = await task();
    r.ports.runner = { run: async (client: string, i: any) => {
      runs += 1;
      return { ok: true, run: { id: "00000000-0000-4000-8000-000000000001",
        client, task: i.task.id, agent: i.task.agent, model: "m",
        state: "done", usage: { inputTokens: 0, outputTokens: 0,
          cachedTokens: 0 }, actualCost: 0, startedAt: AT, endedAt: AT } };
    } } as never;
    const deps = { tools: r.tools, meter: r.meter } as never;
    await marketingExecuteStep(r.ports, deps, { task: t, paid: false,
      step: { kind: t.step as never, artifact: t.artifact as never,
        version: t.version, period: t.period, by: t.agent } }, walk());
  };
  const tick = () => marketingTalksTakeUp(r.ports.store, CLIENT, AT);
  return { r, q, run, tick, task, runs: () => runs };
}

describe("a task that still owes a confirmation", () => {
  it("does not end when its run ends", async () => {
    const x = await owing();
    await x.run();
    expect((await x.task()).state).toBe("blocked");
  });
  it("is asked on a talk task, and is not run again itself", async () => {
    const x = await owing();
    await x.run();
    expect(await x.tick()).toBe(1);
    const t = await talkOf(x.r, x.q.id);
    expect((await x.task(t.askerTask)).artifact).toBe("consult");
    expect((await x.task()).state).toBe("blocked");
    expect(x.runs()).toBe(1);
  });
  it("ends by itself once both sides have confirmed", async () => {
    const x = await owing();
    await x.run();
    await x.tick();
    expect((await x.task()).state).toBe("blocked");
    await close(x.r, x.q.id, "copywriter", true);
    expect((await talkOf(x.r, x.q.id)).state).toBe("confirmed");
    await x.tick();
    expect((await x.task()).state).toBe("done");
    expect(x.runs()).toBe(1);
  });
});
