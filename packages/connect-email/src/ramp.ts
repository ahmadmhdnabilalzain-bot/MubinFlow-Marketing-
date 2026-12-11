// A volume ramp for a new sending domain. No warm-up network: only
// real, consented recipients, most engaged first, with a pause rule.
export type Day = { day: number; max: number };
export type Ramp = { days: Day[]; rules: string[] };

/** Doubling from `start` to `target`, holding each step two days. */
export function rampPlan(target: number, start = 50): Ramp {
  if (!(target > 0) || !(start > 0)) throw new Error("bad volume");
  const days: Day[] = [];
  let v = Math.min(start, target), d = 1;
  while (v < target && days.length < 120) {
    days.push({ day: d, max: v }, { day: d + 1, max: v });
    d += 2; v = Math.min(v * 2, target);
  }
  days.push({ day: d, max: target });
  return { days, rules: [
    "send each day to the most engaged people first",
    "never buy, rent or scrape a list; consent on record only",
    "judge each day with the stop rules before the next step up",
    "on watch, hold the step; on stop, pause and fix the cause",
    "no warm-up network or seed swapping; sending stays off until "
      + "the owner turns it on"] };
}
