// A run with no order whose document is on file under several asks which
// one is meant, in one row of that task. The answer names it, and the
// task's next run works for that order. An answer that names no open
// order of those is asked again, saying why.
import { MARKETING_JOB_PATTERN }
  from "@payroll/contract";
import { HELD_TO } from "../../../../../tools/lib/held-to.mjs";
import type { MarketingAlarm } from "@payroll/contract";
import { marketingRaised, type MarketingStore } from "../ports";
import { marketingClientOrders, marketingRunning } from "./order-of";
import { marketingClosedAt } from "./client-orders";
import { marketingOrdersAsked } from "./doc-pick";
import { marketingStandingRow } from "./standing-row";
import { marketingHeldAlarm, marketingHeldOver } from "./talks-held";
import { marketingRunAt } from "./toolhost-moves";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

type Ref = { artifact: string; version?: number | undefined };
type Meant = { env: MarketingToolEnv } | { refused: MarketingToolAnswer };

const no = (why: string): Meant =>
  ({ refused: marketingToolNo("no-such-document", why) });

/** The document a call names: by `ref`, or by what `artifact_read` asks. */
const named = (tool: string, input: unknown): Ref | undefined => {
  const d = input as { ref?: Ref; artifact?: string; version?: number };
  if (d.ref?.artifact) return d.ref;
  return tool === "artifact_read" && d.artifact
    ? { artifact: d.artifact, version: d.version } : undefined;
};

/** The order the answer names: the whole answer is one asked number,
 * in either case, with at most one full stop after it. */
function namedBy(words: string, asked: readonly string[]): string | null {
  const one = words.trim().replace(/\.$/, "").toUpperCase();
  return asked.includes(one) ? one : null;
}

async function openOf(store: MarketingStore, client: string,
  orders: readonly string[]) {
  const open: string[] = [];
  for (const job of orders) {
    const held = await store.get(client, "job", job);
    const l = await store.list(client, "job-history",
      (e) => e.jobNumber === job);
    if (held.ok && l.ok && marketingClosedAt(l.records
      .map((r) => r.record)) === undefined) open.push(job);
  }
  return open;
}

const wordsOf = (artifact: string, orders: readonly string[],
  open: readonly string[]) => `${artifact} is on file under ${
  orders.join(", ")}: answer with the number only: ${
  open.join(" or ")}`;

/** Files the question with the orders it asks about, in one write. */
const raise = (store: MarketingStore, client: string, subject: string,
  words: string, orders: string[], at: string) => marketingHeldAlarm(store,
  client, subject, "a run with no order", words, at, "run", HELD_TO,
  undefined, undefined, orders as MarketingAlarm["asked"]);

/** The order answered for this task and document, or the question. */
async function meant(env: MarketingToolEnv, artifact: string,
  orders: string[]): Promise<{ job: string } | { asked: string }> {
  const { ports, run } = env;
  const running = await openOf(ports.store, run.client, orders);
  // all ended: they are still the choice, never an empty one
  const open = running.length ? running : orders;
  let why = "";
  for (let n = 1; ; n++) {
    const subject = `which-order ${run.task.id} ${artifact} ${n}`;
    const got = await ports.store.get(run.client, "alarm",
      `talk-held/${subject}`);
    if (!got.ok) {
      const words = `${why}${wordsOf(artifact, orders, open)}`;
      const now = await ports.clock.now();
      const kept = got.code === "not-found" && now.ok && await raise(
        ports.store, run.client, subject, words, orders, now.instant);
      return { asked: kept ? `${words}; end your run`
        : "the question was not kept" };
    }
    const said = got.record.answer?.words;
    // one replaced by a later question is passed over
    if (said === undefined && got.record.closedAt !== undefined) continue;
    if (said === undefined) {
      return { asked: `${got.record.figures}; end your run` };
    }
    const job = namedBy(said, got.record.asked ?? orders);
    if (job && open.includes(job)) return { job };
    why = new RegExp(`^\\s*${MARKETING_JOB_PATTERN}\\.?\\s*$`, "i")
      .test(said)
      ? `${said.trim().toUpperCase()} is not open for it. `
      : "The answer was not the number only. ";
  }
}

/** Asks in this task's one row which order its calendar or plan is of:
 * true where it stands, though the step that asked is then refused. */
export async function marketingAskWhich(env: MarketingToolEnv,
  artifact: string, orders: string[]): Promise<boolean> {
  const got = await meant(env, artifact, orders);
  const kept = (r: typeof got) => !("asked" in r)
    || r.asked !== "the question was not kept";
  marketingRaised(async (store) => kept(await meant({ ...env,
    ports: { ...env.ports, store } }, artifact, orders)));
  return kept(got);
}

/** Writes the order on the task, or takes it off; `queue` also puts a
 * task that stopped at the question back in line. */
async function setOrder(store: MarketingStore, client: string,
  id: string, job: string | undefined, queue = false): Promise<boolean> {
  const held = await store.get(client, "task", id);
  if (!held.ok) return false;
  const { jobNumber: _j, ...bare } = held.record;
  const { blockedReason: _r, blockedAt: _a, blockedNote: _n, ...free } = bare;
  const task = queue ? { ...free, state: "queued" as const } : bare;
  return (await store.replace(client, "task", { ...task,
    ...(job === undefined ? {}
      : { jobNumber: job as NonNullable<typeof _j> }) }, held.version)).ok;
}

/** An order this question wrote on the task, and closed since. */
async function closedSince(env: MarketingToolEnv): Promise<boolean> {
  const { run, ports } = env;
  const job = run.task.jobNumber;
  if (job === undefined) return false;
  const l = await ports.store.list(run.client, "alarm", (a) =>
    a.subject.startsWith(`which-order ${run.task.id} `));
  if (!l.ok || l.records.length === 0
    || (await openOf(ports.store, run.client, [job])).length > 0) {
    return false;
  }
  // with no order open, the ended one that was answered stands
  const all = await marketingClientOrders(ports.store, run.client);
  return (await openOf(ports.store, run.client,
    all.map((w) => w.jobNumber!))).length > 0;
}

/** The orders one of which a calendar or paid plan being filed by a task
 * with no order is for: every order of the client, unless an earlier
 * version of the period is on file without. */
async function unfiled(env: MarketingToolEnv, tool: string,
  input: unknown): Promise<{ artifact: string; orders: string[];
    none: boolean } | null> {
  const e = (input as { document?: { envelope?: { artifact?: string;
    version?: number } } }).document?.envelope;
  const { run, ports } = env;
  if (tool !== "artifact_submit" || run.task.jobNumber !== undefined
    || (e?.artifact !== "content-calendar"
      && e?.artifact !== "paid-media-plan")) return null;
  const before = await ports.store.list(run.client, "document", (d) =>
    d.envelope.artifact === e.artifact && d.period === run.task.period
    && d.envelope.version < (e.version ?? 1));
  if (!before.ok || before.records.length > 0) return null;
  // an order that runs then, of the piece's own service; where none does,
  // every paid one is offered and the person says, even if there is one
  const all = await marketingClientOrders(ports.store, run.client);
  const running = marketingRunning(all, run.task.period,
    e.artifact === "content-calendar" ? "organic-social" : "paid-social");
  const orders = (running.length ? running : all)
    .map((w) => w.jobNumber!).sort();
  return orders.length === 0 ? null
    : { artifact: e.artifact, orders, none: running.length === 0 };
}

/** The task's order written on it, and on this call. */
async function given(env: MarketingToolEnv, job: string): Promise<Meant> {
  const { run, ports } = env;
  // written on the task: every later reader of it has its order too
  if (!await setOrder(ports.store, run.client, run.task.id, job)) {
    return no("the answered order was not kept on the task");
  }
  return { env: { ...env, run: { ...run, task: { ...run.task,
    jobNumber: job as NonNullable<typeof run.task.jobNumber> } } } };
}

/** The call's env, with the order it is for where a person had to say. */
export async function marketingOrderMeant(env: MarketingToolEnv,
  tool: string, input: unknown): Promise<Meant> {
  const { run } = env;
  const ref = named(tool, input);
  const client = (input as { client?: string }).client;
  const filing = client === run.client
    ? await unfiled(env, tool, input) : null;
  if (filing) {
    const [only, ...more] = filing.orders;
    if (more.length === 0 && !filing.none) return given(env, only!);
    const got = await meant(env, filing.artifact, filing.orders);
    return "asked" in got ? no(got.asked) : given(env, got.job);
  }
  if (!ref || client !== run.client) return { env };
  const stale = await closedSince(env);
  if (run.task.jobNumber !== undefined && !stale) return { env };
  if (stale && !await setOrder(env.ports.store, run.client, run.task.id,
    undefined)) return no("the closed order was not taken off the task");
  const { jobNumber: _j, ...bare } = run.task;
  const at = { ...env, run: { ...run, task: bare } };
  const l = await env.ports.store.list(run.client, "document", (d) =>
    d.envelope.artifact === ref.artifact
    && (ref.version === undefined || d.envelope.version === ref.version));
  if (!l.ok) return no(l.message);
  const orders = marketingOrdersAsked(l.records,
    { ...marketingRunAt(at.run), period: run.task.period });
  if (orders.length === 0) return { env: at };
  const got = await meant(at, ref.artifact, orders);
  if ("asked" in got) return no(got.asked);
  return given(at, got.job);
}

const DAY_MS = 86_400_000;

/** The latest question of each task and document. */
function latest(rows: MarketingAlarm[]) {
  const by = new Map<string, MarketingAlarm>();
  const n = (a: MarketingAlarm) => Number(a.subject.split(" ").at(-1));
  for (const row of rows) {
    const of = row.subject.split(" ").slice(1, -1).join(" ");
    if (!by.has(of) || n(by.get(of)!) < n(row)) by.set(of, row);
  }
  return [...by.values()];
}

/** Each open question on the walk's pass: a named order goes on its task,
 * which is queued again; a finished task closes it; an answer that named
 * no open order, or an order closed since, comes back a day on. */
export async function marketingWhichOrderAgain(store: MarketingStore,
  client: string, now: string): Promise<void> {
  const l = await store.list(client, "alarm",
    (a) => a.subject.startsWith("which-order "));
  if (!l.ok) return;
  for (const row of latest(l.records.map((r) => r.record))) {
    if (row.closedAt === undefined) await takeOn(store, client, row, now);
  }
}

/** A row filed without its list asks which orders again, in the next row
 * of its task; false where no two orders hold the document any more. */
async function askAnew(store: MarketingStore, client: string,
  row: MarketingAlarm, now: string): Promise<boolean> {
  const [, task, artifact, n] = row.subject.split(" ");
  const held = await store.get(client, "task", task!);
  const l = await store.list(client, "document",
    (d) => d.envelope.artifact === artifact);
  if (!held.ok || !l.ok) return true;
  const orders = marketingOrdersAsked(l.records, {
    artifact: artifact!, period: held.record.period });
  if (orders.length === 0) return false;
  const open = await openOf(store, client, orders);
  if (await raise(store, client, `which-order ${task} ${artifact} ${
    Number(n) + 1}`, wordsOf(artifact!, orders, open), orders, now)) {
    await marketingHeldOver(store, client, row.subject, "asked again", now);
  }
  return true;
}

async function takeOn(store: MarketingStore, client: string,
  row: MarketingAlarm, now: string): Promise<void> {
  const id = row.subject.split(" ")[1]!;
  const got = await store.get(client, "task", id);
  if (!got.ok && got.code !== "not-found") return;
  const task = got.ok ? got.record : undefined;
  if (task && !row.asked && task.state !== "done"
    && task.state !== "cancelled" && await askAnew(store, client, row, now)) {
    return;
  }
  if (!task || task.state === "done" || task.state === "cancelled") {
    await marketingHeldOver(store, client, row.subject,
      task?.jobNumber && row.answer ? "the task ran with it"
        : "the task finished without this answer", now);
    return;
  }
  const open = await openOf(store, client, row.asked ?? []);
  if (task.jobNumber !== undefined) {
    if ((await openOf(store, client, [task.jobNumber])).length > 0) return;
    if (!await setOrder(store, client, id, undefined)) return;
  }
  const said = row.answer;
  if (!said) return;
  const job = namedBy(said.words, row.asked ?? []);
  if (job && open.includes(job)) {
    await setOrder(store, client, id, job, true);
    return;
  }
  if (Date.parse(now) - Date.parse(said.at) < DAY_MS) return;
  await marketingStandingRow(store, client, { subject: row.subject,
    what: "a run with no order", head: "Still to answer:",
    why: row.history?.[0]?.figures ?? row.figures }, now);
}
