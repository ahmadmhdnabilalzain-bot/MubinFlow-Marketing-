// A clock the test moves: the run is on one invented day, so the same
// slots are due however long the test takes.
import {
  marketingGulfDate, type MarketingClock,
} from "@payroll/marketing/marketing";

export function movingClock(start: string) {
  let t = Date.parse(start);
  const clock: MarketingClock = {
    now: async () => ({ ok: true as const,
      instant: new Date(t).toISOString() }),
    localDate: async () => ({ ok: true as const,
      date: marketingGulfDate(new Date(t).toISOString()) }),
  };
  return { clock, hours: (h: number) => { t += h * 3_600_000; },
    at: () => new Date(t).toISOString() };
}
