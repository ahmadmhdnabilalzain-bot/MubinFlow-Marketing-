// The hard stop of a paid practice run. A model call cannot be cut off
// by money once it has started, so it is refused before it starts when
// what is spent, what running calls hold and what it could cost would
// pass the limit.
import type { ModelSession } from "@payroll/marketing-runner";

/** `limitUsd` for the whole run; `floorUsd` is the least one call is
 * taken to cost, the dearest seen replacing it once higher. */
export function spendMeter(limitUsd: number, floorUsd = 0.5) {
  if (!(limitUsd > 0)) {
    throw new Error("a paid run needs its limit in dollars: set "
      + "PRACTICE_LIMIT_USD");
  }
  let spent = 0;
  let held = 0;
  let dearest = floorUsd;
  const capped = (inner: ModelSession): ModelSession => ({
    run: async (r) => {
      const room = dearest;
      if (spent + held + room > limitUsd) {
        throw new Error(`spend limit of ${limitUsd} dollars: ${
          spent.toFixed(2)} spent, no room for another call`);
      }
      held += room;
      try {
        const end = await inner.run(r);
        spent += end.costMicros / 1e6;
        dearest = Math.max(dearest, end.costMicros / 1e6);
        return end;
      } finally { held -= room; }
    } });
  return { capped, spent: () => spent };
}
