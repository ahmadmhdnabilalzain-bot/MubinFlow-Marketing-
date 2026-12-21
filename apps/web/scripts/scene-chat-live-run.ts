// The scene chat's real seat, live (LEDGER 4rl, 4lc, 4kg): one client
// asks a change of a delivered scene through `jobAct` -> `sceneSay`,
// the account-manager seat answers through the knowledge door (the
// same door and prefix as the maker, 4vc), the client confirms, and one
// round is recorded. No stand-in. The turns, the round and the door's
// usage lines are printed. Claude is uncapped (4nd): the run's budget
// is MF_RUN_BUDGET_USD and the door flags a call over its estimate.
// Nothing real is touched.
// Usage: MF_JOBS_ROOT=<dir> NODE_USE_ENV_PROXY=1 \
//   tsx scripts/scene-chat-live-run.ts
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { loadFixture } from
  "../../../packages/contract/tests/marketing-fixture";
import { plantBrief } from "../../../tools/lib/brief-fixture.mjs";
import { readUsage, spentUsd, jobDir, writeOrderId } from
  "../../../tools/lib/usage.mjs";
import { jobAct, jobOf } from "../src/server/data/mine-job";
import { jobWorld, CLIENT } from "../tests/job-world";

const say = (s: string) => console.log(s);
const root = process.env["MF_JOBS_ROOT"];
if (!root) throw new Error("set MF_JOBS_ROOT");
process.env["MARKETING_CHAT_MODEL"] = "claude-sonnet-5-5";
process.env["MF_RUN_BUDGET_USD"] = "2";
const w = await jobWorld();
const tune = mkdtempSync(path.join(tmpdir(), "scene-live-"));
mkdirSync(path.join(tune, CLIENT, w.job), { recursive: true });
writeFileSync(path.join(tune, CLIENT, w.job, "tune.json"), JSON.stringify(
  { preset: "beams", tokens: ["#0b6e4f", "#f2e8dc", "#c9803a"] }));
process.env["MARKETING_TUNE_FOLDER"] = tune;
const f = loadFixture("website-build");
const { release: _r, ...base } = f["envelope"] as { release?: unknown };
const put = await w.kit.ports.store.create(CLIENT, "document", {
  client: CLIENT, jobNumber: w.job, envelope: { ...base, client: CLIENT,
    version: 40, status: "signed-off", signOff: {
      by: "operations-manager", date: "2027-07-01" } },
  body: f["body"] } as never);
if (!put.ok) throw new Error(put.message);
// the job's folder under the jobs root, as the host makes it
const made = path.join(root, "clients", w.job.slice(0, 6), "jobs",
  `${w.job}-kestrel-website`);
mkdirSync(made, { recursive: true });
const dir = jobDir(root, w.job)!;
// the order names its service, as the host writes it
(writeOrderId as (d: string, o: string, s: string) => void)(dir,
  w.orderId!, "website");
// the order's signed brief, which the door asks for
plantBrief(root, w.orderId!, { envelope: { client: CLIENT } });
const act = (words: string) => {
  const d = new FormData();
  d.set("words", words);
  return jobAct(w.owner, CLIENT, w.job, "sceneSay", d);
};
const turns = async () => {
  const g = await w.kit.ports.store.get(CLIENT, "scene-chat", w.job);
  return g.ok ? g.record.turns : [];
};
say("ASK: " + JSON.stringify(await act(
  "The scene behind the page is too busy and too fast. Slow it down.")));
for (const t of await turns()) say(`${t.from.toUpperCase()}: ${t.text}`);
const kept = await w.kit.ports.store.get(CLIENT, "scene-chat", w.job);
say("PENDING: " + JSON.stringify(kept.ok ? kept.record.pending : null));
say("CONFIRM: " + JSON.stringify(await act("Yes, go ahead.")));
const all = await turns();
say(`LAST ${all.at(-1)?.from.toUpperCase()}: ${all.at(-1)?.text}`);
const r = await jobOf(w.owner, CLIENT, w.job);
say("ROUNDS: " + JSON.stringify(r.ok ? r.value.rounds : r));
say("\nTHE DOOR'S USAGE LINES (" + dir + ")");
for (const l of (readUsage(dir) as Record<string, any>[]).filter((x) =>
  x.outcome !== "pending")) {
  say(JSON.stringify({ step: l.step, role: l.role, outcome: l.outcome,
    costUsd: l.costUsd, packs: (l.packs ?? []).length,
    rulesVersion: l.rulesVersion ?? null, door: l.door?.pool?.prefix
      ?? l.door?.prefix ?? null }));
}
say(`\ntotal USD ${spentUsd(readUsage(dir)).toFixed(3)} (budget 2)`);
await w.kit.close();
process.exit(0);
