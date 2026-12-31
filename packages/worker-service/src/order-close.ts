// Closing the rows of notes that are over. A finished step's rows that
// cannot be closed are owed: the failure is logged, never thrown (the step
// stands, and a throw would run it, and pay for it, again), and the
// order's next pass closes them.
import { marketingHeldOver } from "@payroll/marketing/marketing";
import { logError } from "./error-log";
import type { JobEnv } from "./jobs";
import { DONE, type Noted } from "./order-held";

interface Owed {
  rows: { order: string; alarm: string }[];
  steps: { order: string; step?: string }[];
}
const OWED = "close-owed";

/** Closes the rows of notes that are over: each alarm by itself. */
export async function closeRows(e: JobEnv, client: string,
  held: readonly Noted[], why: string, at: string): Promise<void> {
  for (const h of held) {
    if (!await marketingHeldOver(e.host.ports.store, client, h.alarm, why,
      at)) throw new Error(`talk-held/${h.alarm} could not be closed`);
  }
}

async function update(e: JobEnv, client: string,
  fn: (o: Owed) => Owed): Promise<void> {
  const next = (held?: Owed) => fn(held ?? { rows: [], steps: [] });
  if (e.records.change) {
    await e.records.change<Owed>(OWED, client, next);
  } else {
    await e.records.put(OWED, client,
      next(await e.records.get<Owed>(OWED, client)));
  }
}

const owe = (e: JobEnv, client: string, more: Partial<Owed>) =>
  update(e, client, (o) => ({ rows: [...o.rows, ...more.rows ?? []],
    steps: [...o.steps, ...more.steps ?? []] }));

async function answeredRows(e: JobEnv, client: string, order: string,
  step?: string): Promise<string[]> {
  const l = await e.host.ports.store.list(client, "alarm", (a) =>
    a.order === order && a.subject.startsWith("run ")
    && a.closedAt === undefined
    && (a.answer !== undefined
      || (a.history ?? []).some((h) => h.answer !== undefined))
    && (a.step === undefined || a.step === step));
  if (!l.ok) throw new Error(l.message);
  return l.records.map((x) => x.record.subject);
}

const rowsOf = (alarms: readonly string[]) =>
  alarms.map((alarm) => ({ alarm }) as Noted);

/** A step of the order ran: a row of that step (or one that names none)
 * that a person ever answered is over, however often it was raised again,
 * so none stays open on work done. */
export async function closeAnswered(e: JobEnv, client: string,
  order: string, at: string, step?: string): Promise<void> {
  try {
    await closeRows(e, client,
      rowsOf(await answeredRows(e, client, order, step)), DONE, at);
  } catch (x) {
    logError(x, { client, job: "close-answered" });
    await owe(e, client, { steps: [{ order, ...step ? { step } : {} }] });
  }
}

/** The notes a finished step was held by, each closed or owed. */
export async function closeDone(e: JobEnv, client: string, order: string,
  held: readonly Noted[], at: string): Promise<void> {
  for (const h of held) {
    try {
      await closeRows(e, client, [h], DONE, at);
    } catch (x) {
      logError(x, { client, job: "close-done" });
      await owe(e, client, { rows: [{ order, alarm: h.alarm }] });
    }
  }
}

/** Is the order held by this row again? Such a row is never closed. */
async function holds(e: JobEnv, client: string, order: string,
  alarm: string, kinds: readonly string[]): Promise<boolean> {
  for (const kind of kinds) {
    const rec = await e.records.get(kind, `${client}/${order}`);
    if (JSON.stringify(rec ?? {}).includes(JSON.stringify(alarm))) {
      return true;
    }
  }
  return false;
}

/** True once nothing of this debt is left to close. */
async function paid(e: JobEnv, client: string, order: string,
  alarms: () => Promise<string[]>, at: string,
  kinds: readonly string[]): Promise<boolean> {
  try {
    for (const alarm of await alarms()) {
      if (await holds(e, client, order, alarm, kinds)) continue;
      await closeRows(e, client, rowsOf([alarm]), DONE, at);
    }
    return true;
  } catch (x) {
    logError(x, { client, job: "close-owed" });
    return false;
  }
}

/** Run at every pass: closes what finished steps still owe. `kinds` are
 * the collections an order's record is kept in. */
export async function closeOwed(e: JobEnv, client: string, at: string,
  kinds: readonly string[]) {
  const owed = await e.records.get<Owed>(OWED, client);
  const done = new Set<string>();
  for (const r of owed?.rows ?? []) {
    if (await paid(e, client, r.order, async () => [r.alarm], at, kinds)) {
      done.add(JSON.stringify(r));
    }
  }
  for (const s of owed?.steps ?? []) {
    if (await paid(e, client, s.order,
      () => answeredRows(e, client, s.order, s.step), at, kinds)) {
      done.add(JSON.stringify(s));
    }
  }
  if (!done.size) return;
  const left = <T>(list: T[]) =>
    list.filter((x) => !done.has(JSON.stringify(x)));
  await update(e, client, (o) =>
    ({ rows: left(o.rows), steps: left(o.steps) }));
}
