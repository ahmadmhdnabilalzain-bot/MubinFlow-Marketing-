// The making window of a social month (LEDGER 4wm): on payment every
// piece of the package is queued at once and made in parallel; the
// whole month is due within 24 hours of payment. The owner is alerted
// at 18 hours if any piece is not made; the client sees an honest
// status. Before payment the queue is checked: when it cannot meet 24
// hours for this order, the earliest first day that still keeps 5 UAE
// working days after the month is ready is offered, and why is
// recorded. A video is not part of the 24 hours until its script is
// approved (LEDGER 4xa): its own making starts then.
import {
  earliestFirstDay, floorOf, FORMS, HOUR, type Mix,
} from "./social-calendar";

/** How much making each form takes, in pieces of work (4wn): a
 * generated film is many shots and retries, a motion reel one render.
 * A judgment to be re-measured from the usage lines, not a pack fact. */
export const WEIGHT: Record<keyof Mix, number> = { static: 1,
  carousel: 1.5, motion: 2, cinematic: 6 };

/** The work of a month for its mix; a bare count is one each. */
export const workOf = (m: Mix | number): number => typeof m === "number"
  ? m : FORMS.reduce((n, f) => n + m[f] * WEIGHT[f], 0);

export const MAKE_HOURS = 24;
export const ALERT_HOURS = 18;

export type Making = { paidAt: string; deadline: string; total: number;
  /** Pieces made (checked and ready to show) so far. */
  made: number; alerted?: string; lateTold?: string; shownAt?: string };

export const deadlineOf = (paidAt: string): string =>
  new Date(Date.parse(paidAt) + MAKE_HOURS * HOUR).toISOString();

/** The record kept when payment arrives: the whole month queued. */
export const queueMonth = (paidAt: string, total: number): Making =>
  ({ paidAt, deadline: deadlineOf(paidAt), total, made: 0 });

export type Status = "making" | "ready" | "late" | "shown";

export type Progress = { status: Status; made: number; total: number;
  hoursIn: number; hoursLeft: number; alertDue: boolean };

/** Where the month stands at `now`: honest about lateness. */
export function progressOf(m: Making, now: string): Progress {
  const hoursIn = (Date.parse(now) - Date.parse(m.paidAt)) / HOUR;
  const hoursLeft = (Date.parse(m.deadline) - Date.parse(now)) / HOUR;
  const done = m.made >= m.total;
  const status: Status = m.shownAt ? "shown" : done ? "ready"
    : hoursLeft < 0 ? "late" : "making";
  return { status, made: m.made, total: m.total, hoursIn,
    hoursLeft: Math.max(0, hoursLeft),
    alertDue: !done && hoursIn >= ALERT_HOURS && !m.alerted };
}

export type Load = {
  /** Work (see `workOf`) of other paid orders still to be made. */
  ahead: number;
  /** The work the makers finish in an hour, all in parallel. */
  perHour: number };

export type Capacity = { ok: true; readyAt: string } | { ok: false;
  readyAt: string; firstDay: string; why: string };

/** Whether the queue can make `count` pieces within 24 hours of `now`;
 * when it cannot, the earliest first day that keeps 5 working days
 * after the month is ready, and the reason, to be recorded. */
export function capacityOf(now: string, mix: Mix | number, load: Load):
  Capacity {
  const work = workOf(mix);
  const hours = Math.ceil((load.ahead + work) / Math.max(load.perHour,
    0.01));
  const readyAt = new Date(Date.parse(now) + hours * HOUR).toISOString();
  if (hours <= MAKE_HOURS) return { ok: true, readyAt };
  const firstDay = earliestFirstDay(floorOf(now, readyAt));
  return { ok: false, readyAt, firstDay, why: `the queue holds `
    + `${load.ahead} units of work ahead of this order's ${work}; at `
    + `${load.perHour} an hour the month is ready after ${hours} hours, `
    + `so the first day is ${firstDay}, 5 working days after it is `
    + "ready" };
}
