// The time of a post. Zernio publishes a time in the past at once, and
// reads a time with no zone as UTC, so either would put a client's post
// out by mistake. The door refuses them, and a row off the calendar.
import type { PostIn } from "./rules";

/** How far a scheduled time may sit from the calendar's time. */
const DRIFT_MINUTES = 15;
const ZONED = /T.*(Z|[+-]\d\d:?\d\d)$/;

/** Why the time of a post is refused at `now`, or null. A dry run, and
 * a post with no scheduled time, have no time to read. */
export function postTimeFault(i: PostIn, now: string): string | null {
  const when = i.scheduledFor;
  if (!when || i.dryRun) return null;
  if (!ZONED.test(when) || Number.isNaN(Date.parse(when))) {
    return `scheduledFor "${when}" has no time with a time zone`;
  }
  if (Date.parse(when) <= Date.parse(now)) {
    return `scheduledFor ${when} has gone by: it would post at once`;
  }
  if (i.calendarAt === undefined) return null;
  const off = Math.abs(Date.parse(when) - Date.parse(i.calendarAt));
  // an unreadable calendar time is no time to compare with
  return off <= DRIFT_MINUTES * 60_000 ? null
    : `scheduledFor ${when} is more than ${DRIFT_MINUTES} minutes from `
      + `the calendar's time ${i.calendarAt}`;
}
