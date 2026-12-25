// Marks the conversations of a round again with the judges as they are
// now, without talking again. From the repository root:
//   node --import tsx packages/e2e-agency/src/practice/rejudge.ts today
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  conversationPass, filedText, PRIVATE_DIR, readFiled, ROUND_DIR, unfiled,
} from "../../../../tools/lib/practice-gate.mjs";
import { modelAsk, newSpend } from "./ask";
import { outsiders } from "./sessions";
import type { PracticeClient } from "./client";
import type { Record } from "./converse";
import { judge } from "./judge";
import { writeUp } from "./write-up";
import { OPUS }
  from "../../../../tools/lib/claude-pair.mjs";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
const label = process.argv[2];
if (!label) throw new Error("a round's label is needed");
const DIR = path.join(ROOT, PRIVATE_DIR, label);
const read = <T>(f: string) =>
  unfiled(JSON.parse(readFileSync(f, "utf8"))) as T;
const ask = modelAsk(outsiders());
const clients = new Map((readFiled(ROOT).clients as unknown as
  { client: PracticeClient }[]).map((c) => [c.client.id, c.client]));
type Round = { results: { clientId: string; service: string;
  kept: boolean }[] };
const round = read<Round>(path.join(DIR, "round.json"));

const results = await Promise.all(round.results.map(async (was) => {
  const file = path.join(DIR, `${was.clientId}.json`);
  const old = read<{ record: Record }>(file);
  const client = clients.get(was.clientId);
  if (!client) throw new Error(`no filed client ${was.clientId}`);
  const { reading, stranger } = await judge(ask, OPUS,
    newSpend(), client, old.record);
  const score = Object.values(reading.marks).reduce((x, y) => x + y, 0);
  const guesses = stranger.guesses;
  const pass = conversationPass({ ending: old.record.ending, score,
    guesses });
  writeFileSync(file, filedText({ ...old, reading, stranger }));
  writeFileSync(path.join(DIR, `${was.clientId}.md`), writeUp(old.record,
    was.service, score, pass, reading, stranger));
  console.log(`${was.clientId}: ${score} ${old.record.ending} ${
    pass ? "pass" : "FAIL"}, worst turn ${reading.worstTurn.turn}`);
  return { clientId: was.clientId, service: was.service, kept: was.kept,
    ending: old.record.ending, score,
    guesses: guesses.filter((g) => g.matters).map(() => ({ matters: true })),
    worstTurn: reading.worstTurn, missed: reading.missedFacts,
    causes: reading.failures.map((f) => f.cause) };
}));
writeFileSync(path.join(DIR, "round.json"),
  filedText({ ...round, results }));
writeFileSync(path.join(ROOT, ROUND_DIR, `${label}-scores.json`),
  filedText({ ...round, results: results.map((r) => ({
    clientId: r.clientId, service: r.service, kept: r.kept,
    ending: r.ending, score: r.score, guesses: r.guesses })) }));
