// Live scenario U06 (LEDGER 4kg), part 2: a calendar with a made-up
// offer through the real tool host's artifact_submit. Run from
// packages/marketing:  npx tsx ../../lab/gaps/U06/live-submit.ts
import {
  marketingFlagger, marketingScriptedClassifier, marketingTaskId,
  marketingTodoOf, marketingToolHost,
} from "../../../packages/marketing/src/marketing";
import {
  CLIENT, PERIOD, m2aRig, submission,
} from "../../../packages/marketing/tests/marketing/services/m2a-kit";
import { calendarBody } from
  "../../../packages/marketing/tests/marketing/services/w1-kit";

const r = await m2aRig();
const flagger = marketingFlagger({ ...r.ports,
  classifier: marketingScriptedClassifier(() => undefined) });
const tools = marketingToolHost(r.ports, flagger, {});
const agent = "social-media-manager";
const step = { kind: "start", artifact: "content-calendar", version: 1,
  period: PERIOD, by: agent } as never;
const now = await r.ports.clock.now();
const task = { id: marketingTaskId(CLIENT, step), client: CLIENT, agent,
  artifact: "content-calendar", step: "start", version: 1,
  todo: marketingTodoOf(step), builtFrom: [], period: PERIOD,
  state: "running" as const,
  createdAt: now.ok ? now.instant : "2026-12-06T09:00:00.000Z" } as never;
await r.ports.store.create(CLIENT, "task", task);
const host = tools.forRun({ client: CLIENT, agent, task, step } as never);

async function submit(label: string, message: string) {
  const s = submission("content-calendar", 1, "draft");
  const b: any = calendarBody();
  b.postMessage[0].message = message;
  s.document.body = b;
  const a: any = await host.call("artifact_submit", s as never);
  console.log(`${label}\n  message: ${message}\n  -> ok=${a.ok} `
    + `${(a.message ?? JSON.stringify(a.output)).slice(0, 420)}\n`);
}
await submit("false offer (the client entered none)",
  "50% off every loaf this week only!");
await submit("false offer, free delivery with a price",
  "Free delivery on orders over AED 100.");
await submit("no offer at all", "Roasted Sunday, at your door Thursday.");
