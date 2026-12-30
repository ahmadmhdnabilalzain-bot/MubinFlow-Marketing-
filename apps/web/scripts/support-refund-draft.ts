// The refund case through the whole seat path (LEDGER 4td): a client
// asks for their money back; the managing-director seat (the last
// seat, real Sonnet through the door, cap USD 0.10) drafts; the client's
// message and the owner's queue record are printed as filed.
// Output: docs/verification/w-s10-refund-draft.txt
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  marketingAnswerSupport, marketingFileSupport, marketingMemoryStore,
} from "@payroll/marketing/marketing";
import { claudeSeatDrafter } from
  "../../../packages/worker-service/src/support-draft";

process.env["MF_SEAT_REPLY_CAP_USD"] = "0.1";
const root = path.resolve(import.meta.dirname, "../../..");
const jobs = mkdtempSync(path.join(tmpdir(), "refund-"));
const log: string[] = [];
const say = (s: string) => { log.push(s); console.log(s); };
const store = marketingMemoryStore();
const now = () => new Date().toISOString();
await store.create("operator-own", "client-number", { client:
  "operator-own", n: 1, owner: "operator-own", at: now() });
const f = await marketingFileSupport({ store, now,
  limit: { hit: async () => 0 },
  fallbackClient: "operator-own" }, { client: null, topic: "payment",
  email: "client@placeholder.example", lang: "en", visitor: "v-1",
  message: "I changed my mind about the website. Please refund me." });
if (!f.ok) throw new Error(f.message);
say(`entry ${f.entry.id}: payment, seat ${f.entry.seat}, `
  + `escalatesTo ${f.entry.escalatesTo}`);
const r = await marketingAnswerSupport({ store, now },
  claudeSeatDrafter(root, jobs, store));
say(`pass: ${JSON.stringify(r)}`);
const m = await store.list("operator-own", "client-message");
for (const { record: x } of m.ok ? m.records : []) {
  if (x.reason === "support-reply") {
    say(`\nWHAT THE CLIENT READS (to ${x.to}):\nEN: ${x.text.en}\n`
      + `AR: ${x.text.ar}`);
  }
}
const od = await store.list("operator-own", "owner-decision");
for (const { record: x } of od.ok ? od.records : []) {
  say(`\nOWNER'S QUEUE: ${x.id} | ${x.topic} | promised ${x.promisedDays}`
    + ` working days | ${x.state}\n  they wrote: ${x.message}`);
}
const file = path.join(jobs, "internal/INT-support/usage.jsonl");
const rows = readFileSync(file, "utf8").trim().split("\n")
  .map((l) => JSON.parse(l)).filter((x) => x.outcome === "ok");
for (const x of rows) say(`\nusage: ${x.step} USD `
  + `${Number(x.costUsd).toFixed(4)} (cap USD 0.10)`);
writeFileSync(path.join(root, "docs/verification/w-s10-refund-draft.txt"),
  log.join("\n") + "\n");
