// Where each agent run is recorded: one JSON lines file for each
// attempt at a task, kept in the run folder. The runner writes no
// file itself; this is the sink it is given.
import {
  appendFileSync, mkdirSync, readdirSync, writeFileSync,
} from "node:fs";
import path from "node:path";
import type { RunEvent, RunSink } from "@payroll/marketing-runner";
import { runsDir } from "./ledger";

/** The file of attempt `n` at a task. */
export const runFile = (folder: string, task: string, n: number) =>
  path.join(runsDir(folder), `${task}.${n}.jsonl`);

/** A sink for the next attempt at a task. */
export function taskSink(folder: string, task: string): RunSink {
  mkdirSync(runsDir(folder), { recursive: true });
  const taken = readdirSync(runsDir(folder))
    .filter((f) => f.startsWith(`${task}.`)).length;
  const file = runFile(folder, task, taken + 1);
  writeFileSync(file, "");
  return { event(e: RunEvent) {
    appendFileSync(file, `${JSON.stringify(e)}\n`);
  } };
}
