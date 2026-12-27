// The one rule for a step that gives up, on any order of any kind
// (LEDGER 4qp): nobody is asked. The stop is kept as a record with the
// order, the step and why, and one operations mail says so. Nothing has
// to be answered: the job tries again on its own after a pause.
import { marketingClientLine } from "@payroll/contract";
import { queueClientMessage } from "./client-messages";
import { logError } from "./error-log";
import { rowsOfOrder } from "./row-order";
import { timePhrase } from "./step-times";
import type { JobEnv, JobRan } from "./jobs";

/** Minutes of rest after the third, fourth, fifth and every later
 * failure. The last is a week: a step may spend each time it is tried,
 * so one that keeps failing goes on, but cheaply. */
export const REST_MINUTES = [60, 240, 1440, 10_080] as const;

/** The rest after `n` rounds of giving up (0: the first). */
export const restMinutes = (n: number): number =>
  REST_MINUTES[Math.max(0, Math.min(n, REST_MINUTES.length - 1))]!;

/** The failures from which the rest is a week: from here a paid step is
 * tried again only when something changed. */
export const WEEK_AT = REST_MINUTES.length + 2;

/** What can change under a stopped step: the code that runs it, and what
 * the client has said. Reading it costs nothing. */
export const changeMark = async (e: JobEnv, client: string) =>
  `${process.env["MARKETING_VERSION"] ?? process.env["RENDER_GIT_COMMIT"]
    ?? ""}|${await e.ports.clientAnswered?.(client) ?? ""}`;

/** A paid step that has already rested a week and failed again, with
 * nothing changed since: another try would only cost. */
export const unchanged = async (e: JobEnv, client: string,
  was: { failures: number; mark?: string }) => was.failures >= WEEK_AT
  && await changeMark(e, client) === was.mark;

const NO = ["stop", "do-not-send"];

/** A person answered a row since `since`: what rests on it is tried now,
 * once; an order only on a row of its own. A listed row counts from its
 * release, not from the answer, so one answer is one try. A "stop" wakes
 * nothing. A read that fails leaves the rest standing. */
export async function talkAnswered(e: JobEnv, client: string,
  since: string, order?: string): Promise<boolean> {
  try {
    const l = await e.host.ports.store.list(client, "alarm",
      (a) => a.answer !== undefined
        && !NO.includes(a.answer.reply?.do ?? "")
        && ((a.subject.startsWith("list ") ? a.closedAt : a.answer.at)
          ?? "") > since);
    if (!l.ok || !l.records.length) return false;
    if (order === undefined) return true;
    const mine = await rowsOfOrder(e, client, order);
    for (const { record } of l.records) {
      if (await mine(record)) return true;
    }
    return false;
  } catch (x) {
    logError(x, { client, job: "talk-answered" });
    return false;
  }
}

export type Stop = { order: string; step: string; why: string; at: string };

/** A second stop after the senior seat's fresh read is an alarm to the
 * owner (LEDGER 4er); any other stop is for the record only. */
const mailOf = (client: string, s: Stop) => {
  const alarm = s.why.includes("make-second-stop");
  return { subject: `${alarm ? "ALARM, second stop" : "A step stopped"}: `
    + `${s.order} ${s.step}`,
  text: `${client}, order ${s.order}, step ${s.step}: ${s.why}. `
    + (alarm ? "The senior seat's second read did not settle it. Nothing "
      + "has been sent to the client."
      : "For the record only: nothing waits for an answer.") };
};

/** The question only the client can answer, sent to them as the senior
 * seat wrote it, once. */
async function askClient(e: JobEnv, client: string, key: string,
  s: Stop): Promise<void> {
  const asked = /make-asks-client: (\{.*?\})/.exec(s.why)?.[1];
  if (!asked) return;
  const q = JSON.parse(asked) as { en: string; ar: string };
  await queueClientMessage(e, { client, key: `ask/${key}`, kind: "question",
    at: s.at, en: q.en, ar: q.ar });
}

/** Keeps the stop once for `key` and queues the operations mail. */
export async function recordStop(e: JobEnv, client: string, key: string,
  s: Stop): Promise<void> {
  const rk = `${client}/${key}`;
  if (await e.records.get("gave-up-told", rk)) return;
  console.warn(`gave up: ${client} ${s.order} ${s.step}: ${s.why}`);
  try {
    await askClient(e, client, key, s);
    await e.ports.tellOperations?.({ id: `stop/${rk}`,
      ...mailOf(client, s) });
  } catch (x) {
    // no record yet, so both are queued on a later pass
    console.warn(`stop not told: ${String(x)}`);
    return;
  }
  await e.records.put("gave-up-told", rk, s);
}

/** Records every job of a pass that gave up. */
export async function recordStops(e: JobEnv, client: string,
  ran: readonly JobRan[], at: string): Promise<void> {
  for (const r of ran.filter((x) => x.state === "gave-up")) {
    const day = /\d{4}-\d{2}-\d{2}$/.test(r.slot) ? "daily" : r.slot;
    // `<kind>:<order>`; a job read by the day names no step of its own
    const order = r.job.split(":")[1] ?? r.job;
    const step = /^\d{4}-\d{2}-\d{2}$/.test(r.slot) ? "daily"
      : r.slot.startsWith(`${order}:`) ? r.slot.slice(order.length + 1)
        : r.slot;
    await recordStop(e, client, `${r.job}/${day}`, { order, step,
      why: r.why ?? "no reason given", at });
  }
}

// one matter is one job at one step, whatever day its slot names
const DAY_IN_SLOT = /:?\d{4}-\d{2}-\d{2}$/;
type Matter = { n: number; open: boolean };
const matterAt = (client: string, job: string, slot: string) =>
  `${client}/${job}/${slot.replace(DAY_IN_SLOT, "")}`;

/** The key the lines of this matter are sent under: each kind once. */
export async function delayKey(e: JobEnv, client: string, job: string,
  slot: string): Promise<string> {
  const rk = matterAt(client, job, slot);
  const had = await e.records.get<Matter>("delay-matter", rk);
  const n = had?.n ?? 0;
  if (!had?.open) {
    await e.records.put("delay-matter", rk, { n, open: true });
  }
  const step = slot.replace(DAY_IN_SLOT, "");
  return `delay/${job}${step ? `/${step}` : ""}${n ? `#${n}` : ""}`;
}

/** The step passed: a later fault is a new matter. */
export async function delayOver(e: JobEnv, client: string, job: string,
  slot: string): Promise<void> {
  const rk = matterAt(client, job, slot);
  const had = await e.records.get<Matter>("delay-matter", rk);
  if (had?.open) {
    await e.records.put("delay-matter", rk, { n: had.n + 1, open: false });
  }
}

/** Tells the client once, in the store's own line, when we try again. */
export async function tellDelay(e: JobEnv, client: string, key: string,
  at: string, id: string, vars: Record<string, string> = {}) {
  const w = marketingClientLine(id, vars);
  await queueClientMessage(e, { client, key, kind: "delay", at,
    en: w.en, ar: w.ar });
}

/** No try of our own is left on the clock: the one line that stays true,
 * once for the matter, in place of any promise of a next try. */
export const tellWithTeam = (e: JobEnv, client: string, key: string,
  at: string) => tellDelay(e, client, `${key}/team`, at,
  "order.looking-into-it");

/** The first rest failed too: the client hears the truth, once. */
export async function tellStillTrying(e: JobEnv, client: string,
  key: string, at: string, what: string) {
  await tellDelay(e, client, key, at, "delay.still-trying",
    { what, time: timePhrase(REST_MINUTES[1]) });
}
