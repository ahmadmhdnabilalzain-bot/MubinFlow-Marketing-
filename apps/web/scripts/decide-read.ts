// Reads back the owner's answers and what was sent to the client, from
// a run folder: the second half of scripts/decide-live-run.ts.
import { kit } from "../src/server/host";

const k = await kit();
const c = process.argv[2]!;
const as = await k.ports.store.list(c, "owner-answer");
for (const { record: a } of as.ok ? as.records : []) {
  console.log(`${a.id} | ${a.kind} | by ${a.by} | ${a.at}`);
}
const m = await k.ports.store.list(c, "client-message");
for (const { record: x } of m.ok ? m.records : []) {
  if (x.reason !== "owner-answer") continue;
  console.log(`sent ${x.id} to ${x.to} [${x.state}]\n  EN: ${x.text.en}\n`
    + `  AR: ${x.text.ar}`);
}
const d = await k.ports.store.list(c, "owner-decision");
console.log(`decisions on file: ${d.ok ? d.records.length : "?"}`);
await k.close();
process.exit(0);
