// The scripted agents. A script stands where a model stands: it reads
// the task message the runner gives, and makes the calls that step
// asks for through the real tool host. The pilot's scripted model
// (its sample documents, the sizing of a tier) is reused whole.
import type { MarketingTask } from "@payroll/contract";
import type { ModelSession } from "@payroll/marketing-runner";
import { scripted } from "../../pilot/tests/kit";

const field = (m: string, name: string) =>
  new RegExp(`^${name}: (.*)$`, "m").exec(m)?.[1];

/** The task a message describes (the fields the scripts read). */
export function taskOfMessage(first: string): MarketingTask {
  const todo = /\nto do: ([\s\S]*?)\n\nFollow your operating/
    .exec(first)?.[1] ?? "";
  return { id: /\(give it as "task" to task_update\): (.*)$/m
    .exec(first)?.[1] ?? "task", client: field(first, "client")!,
  step: field(first, "step")!, artifact: field(first, "artifact")!,
  version: Number(field(first, "version to write or act on")),
  period: field(first, "period")!, todo,
  key: field(first, "key"), builtFrom: [] } as unknown as MarketingTask;
}

/** The sample documents name the pilot's client; a script of the road
 * writes for the client the task names. */
function forClient(v: unknown, client: string): unknown {
  if (v === "demo-bakery") return client;
  if (Array.isArray(v)) return v.map((x) => forClient(x, client));
  if (v && typeof v === "object") return Object.fromEntries(
    Object.entries(v).map(([k, x]) => [k, forClient(x, client)]));
  return v;
}

/** One session for every task: it finds its task in the message. */
export function scriptedSession(seen: MarketingTask[] = [],
  said: { tool: string; text: string }[] = []): ModelSession {
  return { run: (r) => scripted(seen)(taskOfMessage(r.first)).run({ ...r,
    dispatch: async (tool, input) => {
      const task = taskOfMessage(r.first);
      const a = await r.dispatch(tool, forClient(input, task.client));
      said.push({ tool, text: a.text.slice(0, 400) });
      return a;
    } }) };
}
