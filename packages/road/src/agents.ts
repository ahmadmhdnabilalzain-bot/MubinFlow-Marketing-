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

/** One session for every task: it finds its task in the message. */
export function scriptedSession(seen: MarketingTask[] = []): ModelSession {
  return { run: (r) => scripted(seen)(taskOfMessage(r.first)).run(r) };
}
