// What a call will really send, sized before it is made (call-cost): the
// door's own assembly (rules, sector guides, action guides, order),
// not the caller's words alone, which were under half of a filed run.
import { actionsFor } from "./action-steps.mjs";
import { assemble, withKnowledge, withPassages } from "./model-door.mjs";
import { barFor } from "./sector-bar.mjs";
import { barBlock } from "./sector-bar-door.mjs";
import { barFirst } from "./sector-bar-wins.mjs";

/** { system, message } as sent: `system` is the cached part. */
export function sentText({ role, service, step, order, system = "", task,
  guides = "" }) {
  const got = actionsFor([], { step, role, order: order?.job,
    stepKind: "make" });
  const k = assemble(role, undefined, { service, step, query: task,
    actionText: `${system}\n${task}`, actions: got.actions,
    byStep: got.step, stepKind: "make" });
  const bar = service === "website" && order ? barFor(order) : null;
  const all = bar?.ok ? barFirst(k, barBlock(bar, { studied: true })) : k;
  return { system: withKnowledge(system, all, guides),
    message: withPassages(task, all) };
}
