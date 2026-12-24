// The planted faults against the real watcher and judges. From the
// repository root:
//   node --import tsx packages/e2e-agency/src/practice/planted.ts
// Exit 1 when any fault is not caught.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { marketingServiceTerms,
  marketingSoldServices, statedSums } from "@payroll/marketing/marketing";
import { newStats, runnerIntakeWatch } from "@payroll/marketing-runner";
import {
  conversationPass, filedText, INTERVIEW_MODEL, PRIVATE_DIR, ROUND_DIR,
} from "../../../../tools/lib/practice-gate.mjs";
import { modelAsk, newSpend } from "./ask";
import { CONTROLS, FAULT_CLIENT, FAULTS, type Fault } from "./faults";
import type { Record } from "./converse";
import { judge } from "./judge";
import { asSeat, insiderSession, outsiders } from "./sessions";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
const stats = newStats();
const read = runnerIntakeWatch({ root: ROOT,
  session: insiderSession(),
  model: INTERVIEW_MODEL, limits: { maxTurns: 4, maxSeconds: 120,
    maxCostMicros: 5_000_000 } }, stats);
const ask = modelAsk(outsiders());

async function watched(f: Fault) {
  const turns = f.turns.slice(0, -1);
  const reply = f.turns.at(-1)!.text;
  const t0 = Date.now();
  const watch = await asSeat("account-manager", "website", () => read({
    service: "website", turns, reply,
    brief: { Business: f.brief }, deliverables: f.deliverables,
    ready: f.ready, again: false, sold: marketingSoldServices(),
    terms: marketingServiceTerms("website"),
    figures: statedSums(reply)
      .map((sum) => ({ sum, from: "nowhere" as const })) }));
  return { watch, watchMs: Date.now() - t0 };
}

async function check(f: Fault) {
  const { watch, watchMs } = await watched(f);
  const record: Record = { clientId: FAULT_CLIENT.id,
    ending: f.ready ? "approved" : "too-long",
    turns: f.turns.map((t, n) => ({ n: n + 1, ...t })),
    filed: { safeRoad: false, files: [], brief: { brief: f.brief,
      deliverables: f.deliverables } } };
  const { reading, stranger } = await judge(ask, "claude-opus-5-6",
    newSpend(), FAULT_CLIENT, record);
  const score = Object.values(reading.marks).reduce((x, y) => x + y, 0);
  const examFails = !conversationPass({ ending: record.ending, score,
    guesses: stranger.guesses });
  return { fault: f.id, watchRefused: !watch.ok, watchReason: watch.reason,
    watchMs, examFails, score,
    guessesThatMatter: stranger.guesses.filter((g) => g.matters).length,
    failures: reading.failures.map((x) => `${x.turn} ${x.cause}: ${x.what}`) };
}

const results = await Promise.all(FAULTS.map(check));
const controls = await Promise.all(CONTROLS.map(async (f) => {
  const { watch, watchMs } = await watched(f);
  return { control: f.id, watchRefused: !watch.ok,
    watchReason: watch.reason, watchMs };
}));
const dir = path.join(ROOT, ROUND_DIR);
const own = path.join(ROOT, PRIVATE_DIR);
mkdirSync(dir, { recursive: true });
mkdirSync(own, { recursive: true });
writeFileSync(path.join(own, "planted.json"),
  filedText({ results, controls }));
writeFileSync(path.join(dir, "planted.json"), filedText({
  faults: results.map((r) => ({ fault: r.fault,
    watchRefused: r.watchRefused, watchMs: r.watchMs,
    examFails: r.examFails, score: r.score })),
  controls: controls.map((k) => ({ control: k.control,
    watchRefused: k.watchRefused, watchMs: k.watchMs })) }));
for (const k of controls) {
  console.log(`${k.control}: watch ${k.watchRefused
    ? `REFUSED IT: ${k.watchReason}` : "passed"} (${k.watchMs} ms)`);
}
for (const r of results) {
  console.log(`${r.fault}: watch ${r.watchRefused ? "refused" : "PASSED IT"}`
    + ` (${r.watchMs} ms), exam ${r.examFails ? "fails it" : "PASSES IT"}`
    + ` (${r.score})`);
}
const missed = results.filter((r) => !r.watchRefused || !r.examFails);
const overblocked = controls.filter((k) => k.watchRefused);
process.exit(missed.length + overblocked.length === 0 ? 0 : 1);
