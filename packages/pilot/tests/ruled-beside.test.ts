// The service host's own runner: a ruled task is run with the manager's
// words and the refused work whole beside it.
import { describe, expect, it } from "vitest";
import type { MarketingTask } from "@payroll/contract";
import { openPilot } from "../src/host";
import { ROOT, tempRun } from "./kit";

const long = (s: string) => `${s} `.repeat(160).trim();

describe("a ruled task on the service host", () => {
  it("gets the words and the refused work whole", async () => {
    let first = "";
    const o = await openPilot({ folder: tempRun(), root: ROOT,
      session: () => ({ run: async (r) => {
        first = r.first;
        return { reason: "finished" as const, turns: 1, costMicros: 0,
          usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
      } }) });
    if (!o.ok) throw new Error(o.message);
    const at = "2026-12-06T09:00:00.000Z";
    const task: MarketingTask = { id: "00000000-0000-4000-8000-0000000000f2",
      client: "demo-bakery", agent: "client-onboarding",
      artifact: "access-checklist", step: "start", builtFrom: [],
      todo: "Take the start step.", period: "2026-12-01-31d", version: 1,
      state: "running", createdAt: at };
    // the services of the period, without which no pack is opened
    const scope = await o.pilot.host.ports.store.create(task.client,
      "scope", { client: task.client,
        period: task.period, inScope: ["always", "website"], out: [] });
    expect(scope.ok, scope.ok ? "" : scope.message).toBe(true);
    const rule = long("Name every access.");
    const work = long("The list I made.");
    const made = await o.pilot.host.ports.store.create(task.client,
      "consult", { id: "talk-1", client: task.client,
        asker: "account-manager", to: task.agent, askerTask: "t-asker",
        consultTask: task.id, n: 1, question: "Is the list complete?",
        state: "answered", answer: rule, answeredAt: at, channel: "return",
        ruler: "managing-director", stands: false, askedAt: at, turns: [
          { by: task.agent, kind: "answer", text: work, at },
          { by: "managing-director", kind: "ruling", text: rule, at }] });
    expect(made.ok, made.ok ? "" : made.message).toBe(true);
    const ran = await o.pilot.ports.runner.run(task.client, { task,
      tools: { call: async () => ({ ok: true, output: {} }) as never } });
    expect(ran.ok, ran.ok ? "" : ran.message).toBe(true);
    await o.pilot.close();
    expect(first).toContain(rule);
    expect(first).toContain(work);
  });
});
