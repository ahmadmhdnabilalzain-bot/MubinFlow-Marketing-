// Reads back the support entries filed on a run folder, with the seat
// each went to: the second half of scripts/support-live-run.ts, in its
// own process so it sees what the running app wrote.
import { kit } from "../src/server/host";

const k = await kit();
for (const c of process.argv.slice(2)) {
  const r = await k.ports.store.list(c, "support-entry");
  if (!r.ok) throw new Error(r.message);
  for (const { record: e } of r.records) {
    console.log(`${e.id} | filed under ${c} | signedIn=${e.signedIn} | `
      + `${e.topic} | ${e.lang} | ${e.email} | order=${e.order ?? "-"}`
      + ` | seat=${e.seat} | escalatesTo=${e.escalatesTo} | ${e.state}`);
    console.log(`   message: ${e.message}`);
  }
  const m = await k.ports.store.list(c, "client-message");
  if (m.ok) for (const { record: x } of m.records) {
    if (x.reason === "support-received") console.log(`   outbox: ${x.id} `
      + `${x.state} -> ${x.text.en}`);
  }
}
await k.close();
process.exit(0);
