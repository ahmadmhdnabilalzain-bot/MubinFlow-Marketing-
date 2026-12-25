// A live scenario of the zip hand-over (LEDGER 4qt): a small built
// site, copied, delivered for a stubbed client with no host. It prints
// the zip listing, the client record and the follow-up schedule. The
// zip is written to a temporary folder, never under jobs/.
import {
  cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import {
  marketingClientRecord, marketingDeliverZip, marketingFollowUpTick,
  marketingRecordHosting, MARKETING_GUIDE_PATHS,
} from "../../src/marketing";
import {
  agent, C, client, ready, readZip, reportsFor, RIGHTS, world,
} from "./zip-kit";

function files(dir: string, rel = ""): { path: string; bytes: Buffer }[] {
  return readdirSync(path.join(dir, rel)).sort().flatMap((n) => {
    const p = path.join(rel, n);
    return statSync(path.join(dir, p)).isDirectory() ? files(dir, p)
      : [{ path: p.split(path.sep).join("/"),
        bytes: readFileSync(path.join(dir, p)) }];
  });
}

it("4qt: live scenario: a stubbed client with no host gets a zip and "
  + "a record", async () => {
  const tmp = mkdtempSync(path.join(tmpdir(), "scenario-4qt-"));
  const built = path.join(tmp, "built"), copy = path.join(tmp, "copy");
  mkdirSync(path.join(built, "assets"), { recursive: true });
  writeFileSync(path.join(built, "index.html"), "<!doctype html><html "
    + "lang=en><title>Rimal Cafe</title><h1>Rimal Cafe</h1>");
  writeFileSync(path.join(built, "ar.html"), "<!doctype html><html "
    + "lang=ar dir=rtl><title>مقهى الرمال</title>");
  writeFileSync(path.join(built, "assets/style.css"), "h1{color:#c60}");
  writeFileSync(path.join(built, "assets/logo.svg"), "<svg/>");
  cpSync(built, copy, { recursive: true });
  const w = await world(20);
  await ready(w);
  await marketingRecordHosting(w.env, { client: C, jobNumber: w.job,
    host: "none-yet",
    domain: "demo-bakery.ae",
    registrar: "not yet chosen", dnsHolder: "unknown",
    at: w.now(), by: client });
  const out = path.join(tmp, "delivered");
  mkdirSync(out);
  const d = await marketingDeliverZip(w.env, agent, { client: C,
    job: w.job, version: 1, name: "Rimal Cafe", files: files(copy),
    reports: reportsFor(), rights: RIGHTS,
    pageRate: async () => [],
    keep: (n, b) => { writeFileSync(path.join(out, n), b);
      return path.join("delivered", n); } });
  expect(d.ok ? "" : d.message).toBe("");
  const zip = readZip(readFileSync(path.join(out, `${w.job}-v1.zip`)));
  w.jump(31 * 86_400_000);
  await marketingFollowUpTick(w.env, C);
  w.jump(60 * 86_400_000);
  await marketingFollowUpTick(w.env, C);
  const r = await marketingClientRecord(w.store, C);
  if (!r.ok) throw new Error(r.message);
  const say = (s: string) => process.stdout.write(`${s}\n`);
  say("=== ZIP LISTING ===");
  for (const [n, t] of zip) say(`${n}  (${t.length} bytes)`);
  say("=== README.txt ===");
  say(zip.get("README.txt") as string);
  say("=== CLIENT RECORD ===");
  say(JSON.stringify(r.record, null, 1));
  say("=== FOLLOW-UP SCHEDULE ===");
  for (const f of r.record.followUps) {
    for (const m of f.reminders) {
      say(`${f.kind} ${f.state}: day ${m.afterDays} due ${m.dueAt} `
        + `queued ${m.queuedAt ?? "no"} (${m.message ?? "-"})`);
    }
  }
  say("=== QUEUED MESSAGES ===");
  const all = await w.store.list(C, "client-message");
  if (all.ok) for (const m of all.records) {
    say(`${m.record.id} [${m.record.state}] EN: ${m.record.text.en}`);
    say(`    AR: ${m.record.text.ar}`);
  }
  // the site files, the README, the guide (4rx) and the 3 reports (WU-6)
  expect(zip.size).toBe(5 + 3 + MARKETING_GUIDE_PATHS.length);
}, 120000);
