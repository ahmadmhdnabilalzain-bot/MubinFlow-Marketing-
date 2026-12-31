// What an agent asks a person: a stored row first, then what brings a
// person to it. A task that waits for a person is always named by an
// open row, and an answer serves only the task that asked: a task that
// says it is blocked with no open question gets a row of its own.
import type {
  MarketingEscalateInput, MarketingTask,
} from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingStore } from "../ports";
import {
  marketingAskers, marketingAskGiven, marketingAskHand, marketingAskKind,
  marketingAskRowKey, marketingAskSaid, marketingAskTask,
} from "./asked-row";
import { gapsOf } from "./asked-gap";
import { marketingKeyedId } from "./common";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

type Tx = Parameters<Parameters<MarketingStore["transaction"]>[1]>[0];
type Stored = { id: string; answer?: string };

/** A row for `task`'s question, as it first waits. */
const rowOf = (task: MarketingTask, id: string, kind: string, why: string,
  words: string, now: string, builtFrom: MarketingTask["builtFrom"]):
  MarketingTask => ({ id, client: task.client,
  ...(task.jobNumber === undefined ? {} : { jobNumber: task.jobNumber }),
  agent: task.agent, artifact: "escalation", step: "start",
  todo: `Asked a person for task ${task.id} (${why}): ${words}`,
  version: 1, key: marketingAskRowKey(kind, id), builtFrom,
  period: task.period, state: "waiting-for-person", createdAt: now });

/** The row of one task's question: asked again by the same task it is
 * the same row. No row serves another task, so a yes is one task's. */
async function stored(env: MarketingToolEnv, i: MarketingEscalateInput,
  said: string, now: string, kind = "team"): Promise<Stored | null> {
  const { run, ports } = env;
  const words = said.replace(/\s+/g, " ").toLowerCase();
  const had = await ports.store.list(run.client, "task", (t) =>
    marketingAskTask(t) && marketingAskers(t).includes(run.task.id));
  if (!had.ok) return null;
  // every id already taken is one of those rows: one more is always free
  for (let n = 1; n <= had.records.length + 1; n += 1) {
    // about another document or version it is another question
    const id = marketingKeyedId("asked", run.client, run.agent,
      run.task.id, words,
      i.ref ? `${i.ref.artifact}/${i.ref.version}` : "-", String(n));
    const r = await ports.store.transaction(run.client, async (tx) => {
      const was = await tx.get(run.client, "task", id);
      if (was.ok) return askedAgain(tx, was.record, run.task.id);
      if (was.code !== "not-found") {
        return marketingRefuse("store-failed", was.message);
      }
      const w = await tx.create(run.client, "task", rowOf(run.task, id,
        kind, i.reason, said, now, i.ref ? [i.ref] : []));
      return w.ok || w.code === "exists" ? marketingOk({ full: false })
        : marketingRefuse("store-failed", w.message);
    });
    if (!r.ok) return null;
    const got = r as unknown as { full: boolean; answer?: string };
    if (!got.full) return { id, ...(got.answer ? { answer: got.answer } : {}) };
  }
  return null;
}

/** The task asks its own question again: it has the answer while the
 * work on it has not ended; after that the question is a new one. */
async function askedAgain(tx: Tx, row: MarketingTask, asker: string) {
  if (row.state === "done" || row.state === "cancelled") {
    return marketingOk({ full: true });
  }
  const given = marketingAskGiven(row);
  if (given === null || marketingAskKind(row) === "failed") {
    return marketingOk({ full: false });
  }
  const t = await tx.get(row.client, "task", asker);
  if (!t.ok) return marketingRefuse("store-failed", t.message);
  const h = await marketingAskHand(tx, t.record, t.version,
    marketingAskSaid(row, given));
  return h.ok ? marketingOk({ full: false, answer: given }) : h;
}

/** A task saying it is blocked: it waits on an open row that names it,
 * or goes on with an answer it has not had, or gets a row of its own. */
export async function marketingAskBlocked(tx: Tx, task: MarketingTask,
  note: string, now: string) {
  if (marketingAskTask(task)) return marketingOk({ goesOn: false });
  const l = await tx.list(task.client, "task", (t) => marketingAskTask(t)
    && marketingAskers(t).includes(task.id));
  if (!l.ok) return marketingRefuse("store-failed", l.message);
  const rows = l.records.map((r) => r.record);
  if (rows.some((r) => r.state === "waiting-for-person")) {
    return marketingOk({ goesOn: false });
  }
  for (const row of rows) {
    const given = marketingAskGiven(row);
    if (given === null) continue;
    const said = marketingAskSaid(row, given);
    if (!task.todo.includes(said)) return marketingOk({ goesOn: said });
  }
  const left = await gapsOf(tx, task);
  if (!left.ok) return left;
  const out = (left as unknown as { fields: string[] }).fields
    .map((f) => `Leave ${f} out of the work: nobody has it. Go on.`)
    .find((line) => !task.todo.includes(line));
  if (out) return marketingOk({ goesOn: out });
  // every id already taken is one of `rows`: one more is always free
  for (let n = 1; n <= rows.length + 1; n += 1) {
    const id = marketingKeyedId("asked-blocked", task.client, task.id,
      note, String(n));
    const w = await tx.create(task.client, "task", rowOf(task, id, "blocked",
      "blocked", note, now, []));
    if (w.ok) return marketingOk({ goesOn: false });
    if (w.code !== "exists") {
      return marketingRefuse("store-failed", w.message);
    }
  }
  return marketingRefuse("store-failed", "no free row id");
}

/** `escalate` to a person: the row, then the notice to our team, then
 * the answer to the agent. No agent's question goes to a client (5dq). A
 * missing fact comes here only where it is a legal must. */
export async function marketingAskPerson(env: MarketingToolEnv,
  i: MarketingEscalateInput): Promise<MarketingToolAnswer> {
  const { run, ports } = env;
  const legal = i.reason === "missing-input";
  const now = await ports.clock.now();
  if (!now.ok) return marketingToolNo("store-failed", "no clock");
  const said = legal ? `fault of our checklist: ${i.field}. LEGAL MUST, `
    + `nothing is made without it: the step waits. ${i.summary.trim()}`
    : i.summary.trim();
  const row = await stored(env, i, said, now.instant,
    legal ? "legal" : "team");
  if (row?.answer !== undefined) {
    return marketingOk({ output: { to: "answered", answer: row.answer } });
  }
  if (row === null) {
    return marketingToolNo("store-failed", "your question was not saved: "
      + "nobody was told");
  }
  const r = await tellTeam(env, row.id);
  return r.ok ? marketingOk({ output: { to: "operator", item: r.item.id } })
    : marketingToolNo("store-failed", r.message);
}

const tellTeam = (env: MarketingToolEnv, id: string) =>
  env.ports.notify.put(env.run.client, { to: { kind: "operator" },
    kind: "operator-advice", refersTo: [id], idempotencyKey: id });
