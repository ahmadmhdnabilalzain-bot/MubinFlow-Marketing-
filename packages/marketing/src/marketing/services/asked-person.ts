// What an agent asks a person: a stored row first, then what brings a
// person to it. A task that waits for a person is always named by an
// open row: asking what is already answered gets the answer at once, and
// a task that says it is blocked with no open question gets a row.
import type {
  MarketingEscalateInput, MarketingTask,
} from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingStore } from "../ports";
import { marketingAskedDesk } from "./asked-client";
import {
  marketingAskers, marketingAskGiven, marketingAskHand, marketingAskKind,
  marketingAskRowKey, marketingAskSaid, marketingAskTask,
  type MarketingAsk,
} from "./asked-row";
import { marketingKeyedId } from "./common";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

type Tx = Parameters<Parameters<MarketingStore["transaction"]>[1]>[0];
type Stored = { id: string; answer?: string };

/** A row for `task`'s question, as it first waits. */
const rowOf = (task: MarketingTask, id: string, to: string, why: string,
  words: string, now: string, builtFrom: MarketingTask["builtFrom"]):
  MarketingTask => ({ id, client: task.client,
  ...(task.jobNumber === undefined ? {} : { jobNumber: task.jobNumber }),
  agent: task.agent, artifact: "escalation", step: "start",
  todo: `Asked a person for task ${task.id} (${why}): ${words}`,
  version: 1, key: marketingAskRowKey(to, id), builtFrom,
  period: task.period, state: "waiting-for-person", createdAt: now });

/** The row of this matter: the same agent, order, document and words are one
  row,
 * and it keeps the answer until the work on it has ended. */
async function stored(env: MarketingToolEnv, i: MarketingEscalateInput,
  to: MarketingAsk["to"], now: string): Promise<Stored | null> {
  const { run, ports } = env;
  const words = i.summary.trim().replace(/\s+/g, " ").toLowerCase();
  for (let n = 1; ; n += 1) {
    // about another document or version it is another question
    const id = marketingKeyedId("asked", run.client, run.agent,
      run.task.jobNumber ?? "-", words,
      i.ref ? `${i.ref.artifact}/${i.ref.version}` : "-", String(n));
    const r = await ports.store.transaction(run.client, async (tx) => {
      const was = await tx.get(run.client, "task", id);
      if (was.ok) return askedToo(tx, was.record, was.version, run.task.id);
      if (was.code !== "not-found") {
        return marketingRefuse("store-failed", was.message);
      }
      const w = await tx.create(run.client, "task", rowOf(run.task, id, to,
        i.reason, i.summary.trim(), now, i.ref ? [i.ref] : []));
      return w.ok || w.code === "exists" ? marketingOk({ full: false })
        : marketingRefuse("store-failed", w.message);
    });
    if (!r.ok) return null;
    const got = r as unknown as { full: boolean; answer?: string };
    if (!got.full) return { id, ...(got.answer ? { answer: got.answer } : {}) };
  }
}

/** The same question asked again. Answered: the asker has the answer at
 * once. Still open, or its work failed: the asker is named on the row. */
async function askedToo(tx: Tx, row: MarketingTask, version: number,
  asker: string) {
  // once the work on it has ended the matter is over: ask anew
  if (row.state === "done") return marketingOk({ full: true });
  const given = marketingAskGiven(row);
  if (given !== null && marketingAskKind(row) !== "failed") {
    const t = await tx.get(row.client, "task", asker);
    if (!t.ok) return marketingRefuse("store-failed", t.message);
    const h = await marketingAskHand(tx, t.record, t.version,
      marketingAskSaid(row, given));
    return h.ok ? marketingOk({ full: false, answer: given }) : h;
  }
  if (row.state !== "waiting-for-person") return marketingOk({ full: true });
  const who = marketingAskers(row);
  if (who.includes(asker)) return marketingOk({ full: false });
  const todo = row.todo.replace(who.join(" "), [...who, asker].join(" "));
  if (todo.length > 2000) return marketingOk({ full: true });
  const w = await tx.replace(row.client, "task", { ...row, todo }, version);
  return w.ok ? marketingOk({ full: false })
    : marketingRefuse("store-failed", w.message);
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
  for (let n = 1; ; n += 1) {
    const id = marketingKeyedId("asked-blocked", task.client, task.id,
      note, String(n));
    const w = await tx.create(task.client, "task", rowOf(task, id, "team",
      "blocked", note, now, []));
    if (w.ok) return marketingOk({ goesOn: false });
    if (w.code !== "exists") {
      return marketingRefuse("store-failed", w.message);
    }
  }
}

/** `escalate` to a person: the row, then what brings a person to it,
 * then the answer to the agent. A missing input is the client's to give,
 * asked by the account manager; anything else is the team's. */
export async function marketingAskPerson(env: MarketingToolEnv,
  i: MarketingEscalateInput): Promise<MarketingToolAnswer> {
  const { run, ports } = env;
  const [owner, now] = await Promise.all([
    ports.store.get(run.client, "switch", run.client), ports.clock.now()]);
  const client = i.reason === "missing-input" && owner.ok;
  if (!now.ok) return marketingToolNo("store-failed", "no clock");
  const row = await stored(env, i, client ? "client" : "team", now.instant);
  if (row?.answer !== undefined) {
    return marketingOk({ output: { to: "answered", answer: row.answer } });
  }
  if (row === null || client && !await marketingAskedDesk(ports.store,
    run.client, row.id, i.summary.trim(), now.instant)) {
    return marketingToolNo("store-failed", "your question was not saved: "
      + "nobody was told");
  }
  const r = await ports.notify.put(run.client, { to: { kind: "operator" },
    kind: "operator-advice", refersTo: [row.id], idempotencyKey: row.id });
  return r.ok ? marketingOk({ output: { to: client ? "user" : "operator",
    item: r.item.id } }) : marketingToolNo("store-failed", r.message);
}
