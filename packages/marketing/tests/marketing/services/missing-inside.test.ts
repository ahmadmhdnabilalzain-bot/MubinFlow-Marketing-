// After payment the client is asked for no new fact (5dq): a colleague
// answers from what is signed, the team gets one row naming the line, and
// only a legal must holds the step.
import { describe, expect, it } from "vitest";
import { marketingAskAnswer, marketingAsks } from "../../../src/marketing";
import { CLIENT, m2aRig, runFor } from "./m2a-kit";

const AGENT = "copywriter";
async function rig(field: string) {
  const r = await m2aRig();
  const run = await runFor(r, AGENT, "start", "copy-deliverable");
  const call = async (name: Parameters<typeof run.host.call>[0],
    i: object) => (await run.host.call(name, { client: CLIENT,
    ...i })) as { ok: boolean; message?: string; output?: any };
  const miss = () => call("escalate", { to: "person", field, urgent: false,
    reason: "missing-input", summary: "The page needs it." });
  const say = (status: string) => call("task_update",
    { task: run.task.id, status, note: "it is missing" });
  const task = async () => {
    const t = await r.ports.store.get(CLIENT, "task", run.task.id);
    if (!t.ok) throw new Error(t.message);
    return t.record;
  };
  const asks = () => marketingAsks(r.ports.store, CLIENT);
  return { r, run, miss, say, task, asks };
}

describe("a fact our list missed, asked by an agent", () => {
  it("goes to the manager, one team row, and nothing waits", async () => {
    const t = await rig("openingHours");
    const a = await t.miss();
    expect(a.ok, a.message).toBe(true);
    await t.miss();
    const colleague = await t.r.ports.store.get(CLIENT, "task",
      a.output.task);
    expect(colleague.ok && colleague.record.todo)
      .toContain("only from what is signed");
    expect(await t.asks()).toMatchObject([{ words: expect.stringContaining(
      "fault of our checklist: openingHours.") }]);
    expect((await t.say("blocked")).ok).toBe(true);
    expect(await t.task()).toMatchObject({ state: "queued",
      todo: expect.stringContaining("Leave openingHours out") });
    expect((await t.asks())).toHaveLength(1);
    const told = await t.r.ports.store.list(CLIENT, "alarm");
    expect(told.ok && told.records).toEqual([]);
  });

  it("that is a legal must holds the step for the team", async () => {
    const t = await rig("licenceNumber");
    const a = await t.miss();
    expect(a.output).toMatchObject({ to: "operator" });
    const [row] = await t.asks();
    expect(row!.words).toContain("LEGAL MUST");
    expect((await t.say("done")).ok).toBe(true);
    expect((await t.task()).state).toBe("waiting-for-person");
    await marketingAskAnswer(t.r.ports.store, CLIENT, row!.id, "It is 12.");
    expect((await t.task()).state).toBe("queued");
  });
});
