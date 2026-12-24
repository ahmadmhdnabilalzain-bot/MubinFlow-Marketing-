// A round of practice clients against the interview, run by hand. From
// the repository root:
//   node --import tsx packages/e2e-agency/src/practice/round.ts \
//     --label today [--n 8] [--watch] [--out dir] [--reuse]
// Set PRACTICE_LIMIT_USD: the run refuses the call that could pass it.
// `--reuse` runs the clients already filed instead of making new ones.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import type { IntakeAgentsConfig } from "@payroll/marketing-runner";
import {
  conversationPass, filedText, INTERVIEW_MODEL, interviewFingerprint,
  PRIVATE_DIR, readFiled, ROUND_DIR, ROUND_SIZE, SERVICES,
} from "../../../../tools/lib/practice-gate.mjs";
import { addSpend, modelAsk, newSpend, type Spend } from "./ask";
import {
  clientLine, DIFFICULTIES, makeClient, type PracticeClient,
} from "./client";
import { converse } from "./converse";
import { judge } from "./judge";
import { insiderSession, outsiders } from "./sessions";
import { todaysInterview } from "./today";
import { writeUp } from "./write-up";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
const PLAYER_MODEL = "claude-sonnet-5-6";
const JUDGE_MODEL = "claude-opus-5-6";

const { values: a } = parseArgs({ options: {
  label: { type: "string" }, n: { type: "string", default: "8" },
  out: { type: "string" }, watch: { type: "boolean", default: false },
  reuse: { type: "boolean", default: false },
  parallel: { type: "string", default: "4" } } });
if (!a.label) throw new Error("--label is needed");
const OUT = path.resolve(ROOT, a.out ?? ROUND_DIR);
const DIR = path.join(ROOT, PRIVATE_DIR, a.label);
const CLIENTS = path.join(OUT, "clients");
mkdirSync(DIR, { recursive: true });
mkdirSync(CLIENTS, { recursive: true });

const ask = modelAsk(outsiders());
const cfg: IntakeAgentsConfig = { root: ROOT, session: insiderSession(),
  model: INTERVIEW_MODEL,
  limits: { maxTurns: 14, maxSeconds: 420, maxCostMicros: 5_000_000 } };
const save = (file: string, v: unknown) =>
  writeFileSync(file, filedText(v));

type Filed = { client: PracticeClient; kept: boolean };

async function clients(want: number): Promise<Filed[]> {
  const filed = readFiled(ROOT, OUT).clients as unknown as Filed[];
  if (a.reuse) return filed;
  const spend = newSpend();
  const kept = filed.filter((f) => f.kept);
  const fresh: Filed[] = [];
  for (let i = 0; i < want; i++) {
    const client = await makeClient(ask, PLAYER_MODEL, spend, {
      service: SERVICES[i % SERVICES.length]!,
      difficulty: DIFFICULTIES[i % DIFFICULTIES.length]!,
      filed: [...filed, ...fresh].map((f) => clientLine(f.client)) });
    client.service = SERVICES[i % SERVICES.length]!;
    fresh.push({ client, kept: false });
    save(path.join(CLIENTS, `${client.id}.json`), fresh.at(-1));
    console.log(`made ${clientLine(client)}`);
  }
  return [...kept, ...fresh];
}

async function one({ client, kept }: Filed) {
  const t0 = Date.now();
  const side = newSpend();
  const judges = newSpend();
  const { interview, stats, notices, watchMs } = todaysInterview(cfg,
    client, a.watch!);
  const record = await converse({ ask, playerModel: PLAYER_MODEL,
    spend: side, client, interview });
  const { reading, stranger } = await judge(ask, JUDGE_MODEL, judges,
    client, record);
  const score = Object.values(reading.marks).reduce((x, y) => x + y, 0);
  const pass = conversationPass({ ending: record.ending, score,
    guesses: stranger.guesses });
  const spend = { interview: stats.perCall, client: side, judges, watchMs,
    seconds: Math.round((Date.now() - t0) / 1000) };
  save(path.join(DIR, `${client.id}.json`), { record, reading, stranger,
    notices, spend });
  writeFileSync(path.join(DIR, `${client.id}.md`), writeUp(record,
    client.service, score, pass, reading, stranger));
  if (!pass) save(path.join(CLIENTS, `${client.id}.json`),
    { client, kept: true });
  console.log(`${client.id}: ${score} ${record.ending} ${
    pass ? "pass" : "FAIL"} (${spend.seconds} s)`);
  return { clientId: client.id, service: client.service, kept,
    ending: record.ending, score, guesses: stranger.guesses,
    worstTurn: reading.worstTurn, missed: reading.missedFacts,
    causes: reading.failures.map((f) => f.cause), spend };
}

async function inTurns<T, R>(items: T[], at: number,
  run: (t: T) => Promise<R>): Promise<PromiseSettledResult<R>[]> {
  const out: PromiseSettledResult<R>[] = [];
  let next = 0;
  await Promise.all(Array.from({ length: at }, async () => {
    while (next < items.length) {
      const i = next++;
      [out[i]] = await Promise.allSettled([run(items[i]!)]);
    }
  }));
  return out;
}

const t0 = Date.now();
// the sources the round ran on, not those on disk when it ends
const fingerprint = interviewFingerprint(ROOT);
const list = await clients(Number(a.n));
const done = await inTurns(list, Number(a.parallel), one);
const results = done.flatMap((d, i) => {
  if (d.status === "fulfilled") return [d.value];
  console.error(`NOT RUN ${list[i]!.client.id}: ${String(d.reason)}`);
  return [];
});
const total: Spend = results.reduce((t, r) => addSpend(addSpend(t,
  r.spend.client), r.spend.judges), newSpend());
for (const c of results.flatMap((r) => r.spend.interview)) {
  total.calls += 1;
  total.inputTokens += c.inputTokens;
  total.outputTokens += c.outputTokens;
  total.cachedTokens += c.cachedTokens;
  total.costMicros += c.costMicros;
}
const round = { label: a.label, at: new Date().toISOString(),
  model: INTERVIEW_MODEL, watched: a.watch,
  fingerprint, seconds: Math.round((Date.now() - t0) / 1000), total,
  results };
save(path.join(DIR, "round.json"), round);
// the public record holds the scores, not what the judges found
const scores = { ...round, results: results.map((r) => ({
  clientId: r.clientId, service: r.service, kept: r.kept,
  ending: r.ending, score: r.score,
  guesses: r.guesses.filter((g) => g.matters).map(() =>
    ({ matters: true })) })) };
save(path.join(OUT, `${a.label}-scores.json`), scores);
if (results.filter((r) => !r.kept).length >= ROUND_SIZE) {
  save(path.join(OUT, "last-round.json"), scores);
}
console.log(JSON.stringify({ seconds: round.seconds, total }));
