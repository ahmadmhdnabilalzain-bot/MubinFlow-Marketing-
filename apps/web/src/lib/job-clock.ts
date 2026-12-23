// How far a website job has come and how long is left, in minutes
// (LEDGER 4xm): no day and no date is promised for our own work. The
// minutes per stage come from the measured step table of the worker
// (packages/worker-service/src/step-times.ts); a test keeps this
// table equal to the sums of that one.
import { STAGES, timelineOf, type Stage, type StageFacts }
  from "./job-stage";

/** Minutes each stage takes, from the measured step medians. The
 * designing stage is the concept steps (direction, concepts, previews,
 * pictures); the building stage is everything after the client
 * approves a concept (visuals, design, movement, build); the checking
 * stage the phone and computer tests. The client's own waits are not
 * counted. */
export const STAGE_MINUTES: Readonly<Record<Stage, number>> = {
  paid: 0, designing: 21, building: 38, checking: 5, ready: 0, live: 0,
};

export type Progress = {
  /** Stages finished, of `total`. */
  done: number; total: number;
  current: Stage;
  /** Minutes left, 0 when nothing is left to wait for. */
  left: number;
  /** The current stage has run past its expected time. Never shown
   * as a failure: the lead is told, the client reads "a little more". */
  slower: boolean;
  /** The job waits on the client: no time is shown. */
  waiting: boolean;
  /** Our side holds the step: no time is shown. */
  held: boolean;
  /** Percent of the bar: the steps counted done, plus the part of the
   * current step already worked through. */
  percent: number;
};

/** What the order job filed (worker-service order-clock.ts). */
export type OrderFacts = { waiting: boolean; left: number;
  slower: boolean; held?: boolean };

/** The bar fills by steps, so it always agrees with "N of 6 steps
 * done"; time inside a step moves it, never as far as the next count.
 * A step with no minutes (the client's own) adds nothing. */
function barPercent(done: number, minutes: number, left: number) {
  const share = minutes > 0 ? 1 - left / minutes : 0;
  const part = Math.min(0.9, Math.max(0, share));
  return Math.round(100 * (done + part) / STAGES.length);
}

/** Where the job stands and the minutes left. `since` is when the
 * current stage began, `now` the present, both ISO instants; `order`
 * is the order job's own clock, which wins when it is there. */
export function clockOf(f: StageFacts, o: { table?: Readonly<
  Record<Stage, number>>; since?: string | null; now?: string;
  order?: OrderFacts | null } = {}): Progress {
  const table = o.table ?? STAGE_MINUTES;
  const rows = timelineOf(f);
  const live = rows.every((r) => r.state === "done");
  const i = live ? STAGES.length - 1
    : Math.max(0, rows.findIndex((r) => r.state === "current"));
  const done = rows.filter((r) => r.state === "done").length;
  const ahead = STAGES.slice(i).reduce((n, s) => n + table[s], 0);
  const spent = o.since && o.now ? Math.max(0,
    (Date.parse(o.now) - Date.parse(o.since)) / 60_000) : 0;
  const stageLeft = table[STAGES[i]!] - spent;
  const ord = o.order && !live && i < STAGES.indexOf("checking")
    ? o.order : null;
  const slower = ord ? ord.slower
    : !live && table[STAGES[i]!] > 0 && stageLeft < 0;
  const left = live ? 0 : ord ? ord.left + table.checking
    : Math.max(0, Math.round(ahead - spent));
  const stageNow = ord ? ord.left : stageLeft;
  const percent = live ? 100
    : barPercent(done, table[STAGES[i]!], stageNow);
  return { done, total: STAGES.length, current: STAGES[i]!, left, slower,
    waiting: ord?.waiting ?? false,
    held: !live && (o.order?.held ?? false), percent };
}

/** Minutes as the client reads them: 1 to 59 minutes, then hours. */
export function minutesWords(m: number): { hours: number;
  minutes: number } {
  const r = Math.max(0, Math.round(m));
  return { hours: Math.floor(r / 60), minutes: r % 60 };
}
