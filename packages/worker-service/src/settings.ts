// What the operator may change without a new build: the limits, the
// pace, and how a failing job is tried again. Every figure is a
// setting with its basis written beside it.
import { MONTH_MAX_RUNS } from "./month-runs";

export type ServiceSettings = {
  /** Steps at once for one client: the pilot's own side-by-side bound
   * (six), each step a model session of its own. */
  perClient: number;
  /** Steps at once in all: two clients' worth. */
  inAll: number;
  /** Agent runs a day for one client, by the Gulf date: a whole
   * package 2 month is made in the first day (month-runs.ts). */
  runsPerDay: number;
  /** A client's runs in one period, whatever the day's limit. */
  runsPerPeriod: number;
  /** Agent runs in one turn of one client: four batches of six, so one
   * client cannot hold the process while others wait. */
  runsPerTurn: number;
  /** Seconds between two ticks when nothing was done. */
  idleSeconds: number;
  /** Seconds a client's lease lasts between renewals. */
  leaseSeconds: number;
  /** Minutes before a failed job is tried again, one for each failure;
   * the last repeats. The third failure is reported. */
  retryMinutes: number[];
  /** Seconds after which a process's heartbeat counts as lost. */
  heartbeatSeconds: number;
  /** A turn running longer than this stops beating, so it shows. */
  maxTickSeconds: number;
};

export const SERVICE_DEFAULTS: Readonly<ServiceSettings> = {
  perClient: 6, inAll: 12, runsPerDay: MONTH_MAX_RUNS,
  runsPerPeriod: MONTH_MAX_RUNS, runsPerTurn: 24,
  idleSeconds: 30, leaseSeconds: 60, retryMinutes: [15, 60, 240],
  heartbeatSeconds: 120, maxTickSeconds: 7200,
};

/** The defaults with what was given put over them; a figure that is not
 * a whole number of at least one is dropped, never stored. */
export function serviceSettings(own: Partial<ServiceSettings> = {}):
  ServiceSettings {
  const out = { ...SERVICE_DEFAULTS, retryMinutes:
    [...SERVICE_DEFAULTS.retryMinutes] };
  for (const k of Object.keys(own) as (keyof ServiceSettings)[]) {
    if (!Object.hasOwn(SERVICE_DEFAULTS, k)) continue;
    const v = own[k];
    if (k === "retryMinutes") {
      if (Array.isArray(v) && v.length > 0 && v.every(whole)) {
        out.retryMinutes = [...v];
      }
    } else if (whole(v)) (out as unknown as Record<string, number>)[k] = v;
  }
  out.perClient = Math.min(out.perClient, out.inAll);
  return out;
}

const whole = (v: unknown): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= 1;

/** One client's own rules the service reads: how long silence waits, and
 * the zone of its clock. The application writes them; the default is
 * two days and the Gulf. */
export type ClientRules = {
  silenceHours: number | "never";
  timeZone: string;
};

export const CLIENT_RULES_DEFAULT: Readonly<ClientRules> = {
  silenceHours: 48, timeZone: "Asia/Dubai",
};
