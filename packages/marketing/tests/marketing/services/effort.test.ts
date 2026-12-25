import { describe, expect, it } from "vitest";
import { CLIENT, m2aRig, runFor } from "./m2a-kit";
import { marketingEffortKind, marketingEffortSums } from
  "../../../src/marketing/services/effort";
import { uid } from "../kit";

const ASK = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };

async function withRuns(r: Awaited<ReturnType<typeof m2aRig>>,
  task: string, costs: number[]) {
  for (const [n, c] of costs.entries()) {
    await r.ports.store.create(CLIENT, "agent-run", {
      id: uid(100 + n + Number("0x" + task.slice(0, 4))), client: CLIENT,
      task, agent: "copywriter", model: "m", state: "done",
      usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 },
      actualCost: c, startedAt: "2026-12-06T09:0" + n + ":00.000Z",
      endedAt: "2026-12-06T09:10:00.000Z" });
  }
}
const rows = async (r: Awaited<ReturnType<typeof m2aRig>>) => {
  const l = await r.ports.store.list(CLIENT, "effort");
  return l.ok ? l.records.map((x) => x.record) : [];
};

describe("effort record", () => {
  it("books one row when a task is done, with runs and cost", async () => {
    const r = await m2aRig();
    const { host, task } = await runFor(r, "copywriter", "start",
      "copy-deliverable");
    await withRuns(r, task.id, [1500, 2500]);
    expect(await rows(r)).toHaveLength(0);
    const body = { client: CLIENT, task: task.id };
    expect(ASK(await host.call("task_update",
      { ...body, status: "done" })).ok).toBe(true);
    const row = (await rows(r))[0]!;
    expect(row).toMatchObject({ client: CLIENT, task: task.id,
      agent: "copywriter", artifact: "copy-deliverable", kind: "work",
      runs: 2, cost: 4000, period: "2026-12-01-31d" });
    expect(row.startedAt < row.endedAt || row.startedAt === row.endedAt)
      .toBe(true);
  });
  it("books none for a task not done, and none twice", async () => {
    const r = await m2aRig();
    const { host, task } = await runFor(r, "copywriter", "start",
      "copy-deliverable");
    const body = { client: CLIENT, task: task.id };
    await host.call("task_update", { ...body, status: "started" });
    await host.call("task_update", { ...body, status: "blocked",
      note: "Waiting for the logo" });
    expect(await rows(r)).toHaveLength(0);
    await host.call("task_update", { ...body, status: "done" });
    await host.call("task_update", { ...body, status: "done" });
    expect(await rows(r)).toHaveLength(1);
  });
  it("names the kind from the artifact and the step", () => {
    const t = { artifact: "copy-deliverable", step: "start" } as any;
    expect(marketingEffortKind(t)).toBe("work");
    expect(marketingEffortKind({ ...t, step: "review" })).toBe("review");
    expect(marketingEffortKind({ ...t, step: "sign-off" }))
      .toBe("sign-off");
    expect(marketingEffortKind({ ...t, artifact: "escalation" }))
      .toBe("escalation");
  });
  it("sums by client, agent and kind, equal to the rows", async () => {
    const r = await m2aRig();
    for (const [agent, art] of [["copywriter", "copy-deliverable"],
      ["graphic-designer", "design-deliverable"]] as const) {
      const { host, task } = await runFor(r, agent, "start", art);
      await withRuns(r, task.id, [1000, 2000]);
      await host.call("task_update", { client: CLIENT, task: task.id,
        status: "done" });
    }
    const all = await rows(r);
    const s = marketingEffortSums(all, "2026-12-01-31d");
    expect(s.total).toMatchObject({ tasks: 2, runs: 4, cost: 6000 });
    for (const g of [s.byClient, s.byAgent, s.byKind]) {
      expect(g.reduce((n, x) => n + x.cost, 0)).toBe(s.total.cost);
      expect(g.reduce((n, x) => n + x.tasks, 0)).toBe(all.length);
    }
    expect(marketingEffortSums(all, "2027-01-01-31d").rows).toBe(0);
  });
  it("is read by the operations manager, and by no maker", async () => {
    const r = await m2aRig();
    const w = await runFor(r, "copywriter", "start", "copy-deliverable");
    await w.host.call("task_update", { client: CLIENT, task: w.task.id,
      status: "done" });
    const ops = await runFor(r, "operations-manager", "start",
      "usage-report");
    const a = ASK(await ops.host.call("artifact_read", { client: CLIENT,
      artifact: "usage-report", part: { kind: "effort",
        period: "2026-12-01-31d" } }));
    expect(a.ok).toBe(true);
    expect(a.output.total.tasks).toBe(1);
    const no = ASK(await w.host.call("artifact_read", { client: CLIENT,
      artifact: "usage-report", part: { kind: "effort" } }));
    expect(no.ok).toBe(false);
  });
});
