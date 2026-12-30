// One pass of the seats over the support entries of a run folder, with
// the real drafter (Sonnet through the usage gateway), then what it
// queued. The second half of scripts/support-live-run2.ts.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { marketingAnswerSupport } from "@payroll/marketing/marketing";
import { claudeSeatDrafter } from
  "../../../packages/worker-service/src/support-draft";
import { kit } from "../src/server/host";

const root = path.resolve(import.meta.dirname, "../../..");
const jobs = process.env["MF_JOBS_ROOT"]!;
const k = await kit();
const draft = claudeSeatDrafter(root, jobs, k.ports.store);
const logged: string[] = [];
const r = await marketingAnswerSupport({ store: k.ports.store,
  now: () => new Date().toISOString() }, async (a) => {
  const d = await draft(a);
  logged.push(`seat ${a.seat} round ${a.round} on ${a.topic}: `
    + (d.ok ? `settled=${d.settled}` : `failed: ${d.message}`));
  return d;
});
console.log(logged.join("\n"));
console.log(`pass: ${JSON.stringify(r)}`);
for (const c of process.argv.slice(2)) {
  const rs = await k.ports.store.list(c, "support-reply");
  if (rs.ok) for (const { record: x } of rs.records) {
    console.log(`reply record ${x.id}: seat=${x.seat} ${x.outcome}`);
  }
  const m = await k.ports.store.list(c, "client-message");
  if (m.ok) for (const { record: x } of m.records) {
    if (x.reason === "support-reply" || x.reason === "support-forward") {
      console.log(`outbox ${x.id} [${x.reason}] to=${x.to} ${x.state}`);
      console.log(`   EN: ${x.text.en}`);
      console.log(`   AR: ${x.text.ar}`);
    }
  }
}
const usage = path.join(jobs, "internal/INT-support/usage.jsonl");
if (existsSync(usage)) {
  const rows = readFileSync(usage, "utf8").trim().split("\n")
    .map((l) => JSON.parse(l) as { costUsd: string | number;
      model: string; outcome: string; step: string })
    .filter((r) => r.outcome === "ok");
  for (const r of rows) console.log(`usage: ${r.step} ${r.model} `
    + `USD ${Number(r.costUsd).toFixed(4)}`);
  const sum = rows.reduce((a, r) => a + Number(r.costUsd), 0);
  console.log(`usage total: ${rows.length} calls, USD ${sum.toFixed(4)}`);
}
await k.close();
process.exit(0);
