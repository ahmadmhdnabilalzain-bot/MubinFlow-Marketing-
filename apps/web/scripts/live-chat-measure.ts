// Where the time of a chat turn goes (LEDGER 5bz): the real client-
// onboarding agent and reviewer on an invented business, each step
// timed. Text calls only, metered; nobody real is touched.
// Usage: NODE_USE_ENV_PROXY=1 tsx scripts/live-chat-measure.ts
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { jobWorld, CLIENT } from "../tests/job-world";
import { chatAct, type ChatAct } from "../src/server/chat-run";
import { runnerChatPeople } from "../src/server/chat-people";
import { judgePresence } from "../src/server/chat-presence";
import { withUsage } from "../src/server/usage-context";

process.env["MF_JOBS_ROOT"] = fs.mkdtempSync(path.join(os.tmpdir(),
  "live-chat-jobs-"));
const w = await jobWorld();
const { agent, reviewer, reader } = runnerChatPeople("claude-sonnet-5-6",
  path.resolve(import.meta.dirname, "../../.."));

let t0 = 0, last = 0;
const marks: string[] = [];
const step = (s: string) => {
  const now = Date.now();
  marks.push(`${s} at ${((now - t0) / 1000).toFixed(1)}s`);
  last = now;
};
let calls = 0;
const timed = <A, R>(name: string, f: (a: A) => Promise<R>) =>
  async (a: A) => {
    const from = Date.now();
    try { return await f(a); }
    finally {
      calls += 1;
      marks.push(`${name} call took ${((Date.now() - from) / 1000)
        .toFixed(1)}s`);
    }
  };
const who = { agent: timed("agent", agent),
  reviewer: timed("reviewer", reviewer), reader, step };

async function turn(label: string, a: ChatAct) {
  marks.length = 0;
  calls = 0;
  t0 = last = Date.now();
  const r = await withUsage({ job: "INT-intake-live-chat",
    step: "intake-chat", role: "client-onboarding", service: "website",
    preBrief: true }, () => chatAct(w.kit.ports, who, a));
  console.log(`\n${label}: ${((Date.now() - t0) / 1000).toFixed(1)}s, ${
    calls} model calls, ${r.ok ? "ok" : `${r.code}: ${r.message}`}`);
  for (const m of marks) console.log(`  ${m}`);
  const g = await w.kit.ports.store.get(CLIENT, "intake-chat", CLIENT);
  if (g.ok) console.log(`  AGENT: ${g.record.turns.at(-1)?.text
    .slice(0, 300)}`);
}

await turn("first turn", { kind: "start", client: CLIENT,
  order: w.orderId });
await turn("reply 1", { kind: "reply", client: CLIENT, text: "We are "
  + "Salt and Fig, a small home bakery in Ajman. We have no website yet. "
  + "Families order birthday cakes from us on Instagram." });
await turn("reply 2", { kind: "reply", client: CLIENT, text: "We bake on "
  + "the day of delivery, supermarket cake is dry by evening. About "
  + "thirty families order every month." });
for (const m of ["are you there?", "where are you? also we close Fridays"]) {
  const from = Date.now();
  const v = await judgePresence(m, CLIENT);
  console.log(`presence "${m}": ${JSON.stringify(v)} in ${((Date.now()
    - from) / 1000).toFixed(1)}s`);
}
await w.kit.close();
