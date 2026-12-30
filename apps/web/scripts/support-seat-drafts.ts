// One live reply draft for each seat that answers support (LEDGER 4td):
// the real door, Sonnet, the hold on, the cap on; prints each draft and
// its cost from the usage gateway. Output: docs/verification/w-s8-drafts.txt
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { claudeSeatDrafter } from
  "../../../packages/worker-service/src/support-draft";

process.env["MF_SEAT_REPLY_CAP_USD"] = "0.3";
const root = path.resolve(import.meta.dirname, "../../..");
const jobs = mkdtempSync(path.join(tmpdir(), "seat-drafts-"));
const OUT = path.join(root, "docs/verification/w-s8-drafts.txt");
const log: string[] = [];
const say = (s: string) => { log.push(s); console.log(s); };
// a client who has bought nothing
const draft = claudeSeatDrafter(root, jobs, { list: async () =>
  ({ ok: true, records: [] }) } as never);
const cases = [
  { seat: "account-manager", matter: "client-comms", topic: "complaint",
    message: "Please change the phone number on my site to 050 123 4567." },
  { seat: "operations-manager", matter: "build-qa", topic: "delivery",
    message: "I cannot open the zip file. Where are the set-up guides?" },
  { seat: "managing-director", matter: "money-scope", topic: "payment",
    message: "I changed my mind about the site. I want my money back." },
];
for (const c of cases) {
  const d = await draft({ ...c, client: "C-0001", round: 1, lang: "en",
    email: "client@placeholder.example" });
  say(`== ${c.seat} (${c.topic}) ==`);
  say(d.ok ? `settled=${d.settled}\nEN: ${d.en}\nAR: ${d.ar}`
    : `failed: ${d.message}`);
}
const file = path.join(jobs, "internal/INT-support/usage.jsonl");
const rows = readFileSync(file, "utf8").trim().split("\n")
  .map((l) => JSON.parse(l)).filter((r) => r.outcome === "ok");
say("== costs (the gateway's usage lines) ==");
let sum = 0;
for (const r of rows) {
  sum += Number(r.costUsd);
  say(`${r.step}: USD ${Number(r.costUsd).toFixed(4)}, `
    + `${r.units.tokensIn} tokens in`);
}
say(`total: ${rows.length} calls, USD ${sum.toFixed(4)} (cap USD 0.30 `
  + "for each reply)");
writeFileSync(OUT, log.join("\n") + "\n");
