// What the lesson tests share: a rig with its own lesson store, the
// run of an agent, a proposal and an approved lesson.
import { expect } from "vitest";
import type { MarketingStep } from "@payroll/engine/marketing";
import {
  marketingMemoryLessonStore, marketingTaskId, marketingTodoOf,
} from "../../../src/marketing";
import { marketingToolHost }
  from "./pointed-host";
import { CLIENT, PERIOD, m2aRig } from "./m2a-kit";

export { CLIENT, PERIOD };
export const ASK = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };
export const ART = "marketing-strategy";
export const RULE = "Do state the budget as a range with its basis.";

export async function rig() {
  const r = await m2aRig();
  const lessons = marketingMemoryLessonStore();
  const tools = marketingToolHost(r.ports, r.flagger, { lessons });
  const as = async (agent: string, kind = "start", artifact = ART,
    client = CLIENT, version = 1) => {
    const step = { kind, artifact, version, period: PERIOD, by: agent,
    } as MarketingStep;
    const task = { id: marketingTaskId(client, step), client,
      agent: agent as never, artifact: artifact as never, step: kind,
      version, todo: marketingTodoOf(step), builtFrom: [],
      period: PERIOD, state: "running" as const,
      createdAt: "2026-12-06T09:00:00.000Z" };
    await r.ports.store.create(client, "task", task);
    return tools.forRun({ client, agent: agent as never, task, step });
  };
  return { r, lessons, tools, as };
}

export const propose = (o: object = {}) => ({ client: CLIENT, scope: "client",
  roles: ["marketing-strategist"], artifacts: [ART], trigger: "return",
  ground: "rule", rule: RULE, evidence: "strategy-v1-p1", ...o });

/** Each proposer's yes to the decision, on its own task. */
export async function confirmDecisions(x: Awaited<ReturnType<typeof rig>>) {
  const l = await x.r.ports.store.list(CLIENT, "consult",
    (c) => c.channel === "lesson" && c.state !== "confirmed");
  for (const { record } of l.ok ? l.records : []) {
    const t = await x.r.ports.store.get(CLIENT, "task", record.askerTask);
    if (!t.ok) throw new Error(t.message);
    const task = { ...t.record, state: "running" as const };
    const host = x.tools.forRun({ client: CLIENT, agent: task.agent, task,
      step: { kind: "start", artifact: task.artifact,
        version: task.version, by: task.agent } as never });
    const a = ASK(await host.call("talk_close", { client: CLIENT,
      talk: record.id, settled: true, words: "I have it." } as never));
    expect(a.ok, a.message).toBe(true);
  }
}

export async function approved(x: Awaited<ReturnType<typeof rig>>, o = {},
  unconfirmed = false) {
  const p = ASK(await (await x.as("creative-director", "review"))
    .call("lesson_propose", propose(o) as never));
  expect(p.ok, p.message).toBe(true);
  const d = ASK(await (await x.as("account-manager", "show",
    "client-update")).call("lesson_decide", { client: CLIENT,
    id: p.output.id, decision: "approve", reason: "right" }));
  expect(d.ok, d.message).toBe(true);
  if (!unconfirmed) await confirmDecisions(x);
  return p.output.id as string;
}

