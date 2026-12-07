// The one clock of the host. A host is given one (`HostDeps.now`, in
// milliseconds) or reads the machine's, once, here; every part of it
// takes its time from this and from nothing else, so that a test that
// injects a clock sees no other time, and a host runs the same at any
// hour. The Gulf day is UTC+4, with no summer time.
import type { MarketingClock } from "@payroll/marketing/marketing";

const GULF_MS = 4 * 3_600_000;

export type HostClock = {
  /** Milliseconds since the epoch. */
  ms(): number;
  /** The instant as an ISO 8601 string. */
  iso(): string;
  /** The Gulf date, `YYYY-MM-DD`. */
  day(): string;
  /** The same clock as the Clock port. */
  port: MarketingClock;
};

/** Makes the clock from a source of milliseconds. */
export function hostClock(now: () => number = () => Date.now()):
HostClock {
  const iso = () => new Date(now()).toISOString();
  const day = () => new Date(now() + GULF_MS).toISOString().slice(0, 10);
  return { ms: now, iso, day, port: {
    now: async () => ({ ok: true as const, instant: iso() }),
    localDate: async () => ({ ok: true as const, date: day() }) } };
}
