// A wait on our side that lasts is told to the account manager: what is
// missing and the way on, a row for each reason. An answered one comes
// back a day later; the row closes when the order moves on. The client's
// own waits, the clock's
// and a read-back page (filed on the team's queue, team-matter.ts) are
// told elsewhere. A held row has its own alarm (order-held.ts).
import { HELD_TO } from "../../../tools/lib/held-to.mjs";
import {
  marketingHeldAlarm, marketingHeldOver, marketingShown,
} from "@payroll/marketing/marketing";
import { logError } from "./error-log";
import type { JobEnv } from "./jobs";
import { waitedFor } from "./order-waiting";
import type { OrderState } from "./types";

/** Shorter waits pass by themselves. */
const LASTS_MINUTES = 60;

const AGAIN = "Put right what is named; the step is tried again on its own.";
export const AFTER_TALK = "Delivery waits until that talk is confirmed.";

export type Stuck = { client: string; order: string; st: OrderState;
  why: string; at: string; way?: string };

/** True where the wait is the client's, the clock's, or told already. */
const elsewhere = (s: Stuck) => {
  const { who } = waitedFor(s.st, s.why);
  return (who !== "team" && who !== "owner" && s.way === undefined)
    || s.why.includes("held-by-read-back");
};

type Had = { step: string; since: string;
  /** The reason told, its numbers masked: the same matter. */
  told?: string | undefined;
  row?: string | undefined; n?: number | undefined;
  /** The row of each reason this step has told. */
  rows?: Record<string, string> | undefined };

/** What changes by itself, known by its form: a time stamp, a message's
 * or request's id. An amount, a page or an order number is the reason. */
const STAMP = "\\d{4}-\\d\\d-\\d\\dT[\\d:.]+(Z|[+-]\\d\\d:\\d\\d)?";
const HEX = "[0-9a-f]";
const BY_ITSELF = new RegExp([STAMP, "\\b(msg|req)_[A-Za-z0-9]+",
  `\\b${HEX}{8}-${HEX}{4}-${HEX}{4}-${HEX}{4}-${HEX}{12}\\b`]
  .join("|"), "g");
const reason = (why: string) => why.replace(BY_ITSELF, "~");

/** Call each time the order is found waiting: the first call of a step
 * starts its time, and one long enough after raises the alarm; another
 * reason is told at once. A telling that fails never holds up the order:
 * the next pass tries again. */
export async function waitLasts(e: JobEnv, s: Stuck): Promise<void> {
  await told(e, s).catch((x: unknown) =>
    logError(x, { client: s.client, job: "order-stuck" }));
}

/** The order moved on, or the wait is no longer ours: its row closes. */
export async function unstuck(e: JobEnv, client: string, order: string,
  at: string): Promise<void> {
  const rk = `${client}/${order}`;
  const had = await e.records.get<Had>("order-stuck", rk);
  if (!had?.row) return;
  if (await close(e, client, had.row, "the order moved on", at)) {
    const { told: _t, row: _r, ...rest } = had;
    await e.records.put("order-stuck", rk, rest);
  }
}

const close = (e: JobEnv, client: string, row: string, why: string,
  at: string) =>
  marketingHeldOver(e.host.ports.store, client, row, why, at);

async function told(e: JobEnv, s: Stuck): Promise<void> {
  if (elsewhere(s)) return unstuck(e, s.client, s.order, s.at);
  const rk = `${s.client}/${s.order}`;
  let had = await e.records.get<Had>("order-stuck", rk);
  if (had?.step !== s.st.step) {
    await unstuck(e, s.client, s.order, s.at);
    had = { step: s.st.step, since: s.at, n: had?.n };
    await e.records.put("order-stuck", rk, had);
    return;
  }
  const said = marketingShown(`order ${s.order}, step ${s.st.step}: ${
    s.why}. ${s.way ?? AGAIN}`, 400);
  const key = reason(s.why);
  if (had.row !== undefined && had.told === key) {
    await standing(e, s, had.row, said);
    return;
  }
  const minutes = (Date.parse(s.at) - Date.parse(had.since)) / 60_000;
  if (had.row === undefined && had.rows === undefined
    && minutes < LASTS_MINUTES) return;
  // a reason told before goes back to its own row and that row's answer
  const known = had.rows?.[key];
  const n = known ? had.n! : (had.n ?? 0) + 1;
  const row = known
    ?? `stuck ${s.order} ${s.st.step}${n > 1 ? ` #${n}` : ""}`;
  if (!await standing(e, s, row, said)) return; // tried again next pass
  if (had.row) await close(e, s.client, had.row, "the reason changed", s.at);
  await e.records.put("order-stuck", rk,
    { ...had, told: key, row, n, rows: { ...had.rows, [key]: row } });
}

const raise = (e: JobEnv, s: Stuck, row: string, said: string) =>
  marketingHeldAlarm(e.host.ports.store, s.client, row,
    `order ${s.order}`, said, s.at, "run", HELD_TO, "step-stuck",
    undefined, undefined, s.order);

const DAY_MS = 86_400_000;

/** The matter's row brought to now: an open one shows it as it is, an
 * answered one is left its day and then asked again. False where the
 * store took no row. */
async function standing(e: JobEnv, s: Stuck, row: string,
  said: string): Promise<boolean> {
  const store = e.host.ports.store;
  const got = await store.get(s.client, "alarm", `talk-held/${row}`);
  if (got.ok) {
    const { answer, closedAt, figures } = got.record;
    if (answer && Date.parse(s.at) - Date.parse(answer.at) < DAY_MS) {
      return true;
    }
    if (!answer && !closedAt) {
      // a lost write is made on the next pass
      if (figures !== said) {
        await store.replace(s.client, "alarm",
          { ...got.record, figures: said }, got.version);
      }
      return true;
    }
  }
  return raise(e, s, row, said);
}
