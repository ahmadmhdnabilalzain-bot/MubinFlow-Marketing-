// The brief's yes rule is never skipped by a missing job: a document an
// agent files with or without one is refused unless the client said yes
// to the brief it cites. Filed by the agent's own hand-in, on the
// host's own store.
import { describe, expect, it } from "vitest";
import {
  marketingFlagger, marketingScriptedClassifier,
} from "@payroll/marketing/marketing";
import { marketingToolHost }
  from "../../marketing/tests/marketing/services/pointed-host";
import { submission }
  from "../../marketing/tests/marketing/services/m2a-kit";
import { CLIENT, freshDb, host } from "./kit";
import { paidOrder } from "./seat-order";

const JOB = "C-0001-J001";
const PERIOD = "2026-12-01-31d";
const BRIEF = { artifact: "client-brief", version: 40 };

/** The maker's hand-in, by a task that does or does not name the job. */
async function handIn(jobNumber?: string) {
  const h = await host(await freshDb());
  const s = h.ports.store;
  await paidOrder(h, { client: CLIENT, order: `${CLIENT}-order`, job: JOB,
    doc: "client-brief" });
  const task = { id: "7a0b5c58-0a1d-4c1e-8f3a-444444444444",
    client: CLIENT, agent: "marketing-strategist",
    artifact: "research-dossier", step: "start", version: 1,
    todo: "make",
    builtFrom: [BRIEF], period: PERIOD, state: "running",
    createdAt: "2026-12-06T09:00:00Z",
    ...(jobNumber ? { jobNumber } : {}) };
  const made = await s.create(CLIENT, "task", task as never);
  expect(made.ok ? "" : made.message).toBe("");
  const flagger = marketingFlagger({ ...h.ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const tools = marketingToolHost(h.ports, flagger, {}).forRun({
    client: CLIENT, agent: task.agent as never, task: task as never,
    step: { kind: "start", artifact: "research-dossier", version: 1,
      period: PERIOD, by: task.agent } as never });
  const given = submission("research-dossier", 1, "draft", CLIENT);
  given.document.envelope.builtFrom = [BRIEF];
  const answer = await tools.call("artifact_submit" as never,
    { ...given, used: [{ ref: BRIEF,
      words: "I take its goals for my own work." }] } as never) as
    { ok: boolean; message?: string };
  const kept = await s.list(CLIENT, "document", (d) =>
    d.envelope.artifact === "research-dossier");
  await h.close();
  return { answer, kept: kept.ok ? kept.records.length : -1 };
}

describe("an agent's document for a client's order", () => {
  it("is refused with no job and no yes to the brief", async () => {
    const r = await handIn();
    expect(r.answer.message).toMatch(/not the brief the client said yes/);
    expect(r.kept).toBe(0);
  });
  it("is refused when its job's order has no yes to the brief", async () => {
    const r = await handIn(JOB);
    expect(r.answer.message).toMatch(/not the brief the client said yes/);
    expect(r.kept).toBe(0);
  });
});
