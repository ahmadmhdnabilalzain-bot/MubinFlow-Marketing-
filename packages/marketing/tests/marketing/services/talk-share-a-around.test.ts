// A tool that files with the store itself, not `marketingFiling`, ends
// ok with no confirmation written: the host fails loudly on it.
import { describe, expect, it, vi } from "vitest";
import { CLIENT, m2aRig, runFor, storeDoc } from "./m2a-kit";

vi.mock("../../../src/marketing/services/toolhost-misc", async (real) => ({
  ...await real<object>(),
  marketingToolTask: async (env: any) => env.ports.store.transaction(
    env.run.client, async () => ({ ok: true, message: "" })),
}));

const DOC = "measurement-plan";

describe("a tool that files around the helper", () => {
  it("is a loud failure where there is something to confirm", async () => {
    const r = await m2aRig();
    await storeDoc(r, DOC, 1, "signed-off", { signOff: {
      by: "account-manager", date: "2026-12-06" } });
    const { task, step } = await runFor(r, "copywriter", "start",
      "copy-deliverable");
    const built = { ...task,
      builtFrom: [{ artifact: DOC as never, version: 1 }] };
    const got0 = await r.ports.store.get(CLIENT, "task", task.id);
    if (!got0.ok) throw new Error(got0.message);
    await r.ports.store.replace(CLIENT, "task",
      { ...got0.record, builtFrom: built.builtFrom }, got0.version);
    const host = r.tools.forRun({ client: CLIENT, agent: task.agent,
      task: built as never, step });
    const got = await host.call("task_update", { client: CLIENT,
      task: task.id, status: "done", used: [{ words: "I use its targets.",
        ref: { artifact: DOC, version: 1 } }] }).then((a: any) => a,
      (e: Error) => ({ threw: e.message }));
    expect(JSON.stringify(got)).toContain("confirmation was not written");
  });
});
