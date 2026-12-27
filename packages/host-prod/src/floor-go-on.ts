// The go-on of a floor talk held in a folder with no order: one new run.
// The row's alarm closes only once that run has ended the talk. The run is
// claimed by a living process (the talks' own lock): a later pass leaves a
// live run alone and takes a dead one once. A run that throws, stops or
// dies twice leaves the same alarm open again, for a person's new answer.
import fs from "node:fs";
import path from "node:path";
import type { MarketingAlarm } from "@payroll/contract";
import type { ProdHost } from "./build";

const REPO = path.resolve(import.meta.dirname, "../../..");

/** The floor-guidelines command, as `floor-preflight.mjs` runs it. */
export type FloorRun = (args: string[]) =>
  Promise<{ code: number; out: string }>;

export type FloorRow = { client: string; subject: string; dir: string;
  job: string; matter: string };

async function read(h: ProdHost, r: FloorRow) {
  const got = await h.ports.store.get(r.client, "alarm",
    `talk-held/${r.subject}`);
  if (!got.ok) throw new Error(got.message);
  return got;
}

async function put(h: ProdHost, r: FloorRow, record: MarketingAlarm,
  version: number) {
  const w = await h.ports.store.replace(r.client, "alarm", record, version);
  if (!w.ok) throw new Error(w.message);
}

/** The answer goes to the history and the alarm waits for another. */
async function reopen(h: ProdHost, r: FloorRow, why: string) {
  const { record, version } = await read(h, r);
  const { answer, ...open } = record;
  if (!answer) return;
  // nothing is cut: a reason too long for the row is in the log, whole
  const long = why.length > 600;
  if (long) console.error(`[floor-go-on] ${r.job}: ${why}`);
  await put(h, r, { ...open, history: [...record.history ?? [],
    { figures: record.figures, raisedAt: record.raisedAt, answer }],
  noted: [...record.noted ?? [], { by: answer.by, at: h.time.iso(),
    words: long ? "The new run did not pass; the whole reason is in "
      + "the server's log." : why }] }, version);
}

const stillHeld = (r: FloorRow) => [r.dir, path.join(r.dir, "people")]
  .map((d) => path.join(d, "held.json")).filter((f) => fs.existsSync(f))
  .some((f) => (JSON.parse(fs.readFileSync(f, "utf8")) as
    { matter?: string }[]).some((x) => x.matter === r.matter));

/** Marks on the row that a run of this answer begins; false where two of
 * them never came back. Only the holder of the claim asks. */
async function marked(h: ProdHost, r: FloorRow) {
  const { record, version } = await read(h, r);
  const { answer, noted = [] } = record;
  // the answers before this one are in the history: one mark an answer
  const first = `a new run was started for go-on ${
    (record.history ?? []).length + 1}, of ${answer!.at}`;
  const second = `${first}, taken again`;
  if (noted.some((n) => n.words === second)) return false;
  const words = noted.some((n) => n.words === first) ? second : first;
  await put(h, r, { ...record, noted: [...noted,
    { by: answer!.by, at: h.time.iso(), words }] }, version);
  return true;
}

async function claimed(h: ProdHost, r: FloorRow, run?: FloorRun) {
  const { record } = await read(h, r);
  if (!record.answer || record.closedAt) return;
  if (!await marked(h, r)) {
    return reopen(h, r, "The new run did not come back.");
  }
  try {
    const { floorGoOn } = await import(path.join(REPO,
      "tools/lib/floor-guide-rows.mjs")) as
      { floorGoOn: (job: string, run?: FloorRun) => Promise<string> };
    const said = await floorGoOn(r.job, run);
    if (stillHeld(r)) {
      return reopen(h, r, `The new run left the talk held: ${said}`);
    }
  } catch (e) {
    return reopen(h, r, `The new run failed: ${String(e)}`);
  }
  const now = await read(h, r);
  await put(h, r, { ...now.record, closedAt: h.time.iso() }, now.version);
}

/** Carries the answer on the alarm of `r`, where it is a go-on. */
export async function floorAnswered(h: ProdHost, r: FloorRow,
  run?: FloorRun) {
  const { tryLock } = await import(path.join(REPO,
    "tools/lib/file-lock.mjs")) as
    { tryLock: (file: string) => (() => void) | null };
  const release = tryLock(path.join(r.dir, "floor-run.lock"));
  // another living process holds it: its run is under way
  if (!release) return;
  try {
    await claimed(h, r, run);
  } finally { release(); }
}
