// A clock that is set and moved by hand.
import {
  marketingGulfDate, marketingOk,
  type MarketingClock,
} from "../ports";

/** The test clock: set it, advance it. */
export interface MarketingTestClock extends MarketingClock {
  /** Sets the instant. */
  set(instant: string): void;
  /** Moves the instant on by milliseconds. */
  advance(ms: number): void;
  /** The instant now, without waiting. */
  peek(): string;
}

/** Makes a clock that starts at `start`. */
export function marketingTestClock(
  start = "2026-12-06T09:00:00.000Z",
): MarketingTestClock {
  let ms = Date.parse(start);
  const iso = () => new Date(ms).toISOString();
  return {
    set(instant) { ms = Date.parse(instant); },
    advance(by) { ms += by; },
    peek: iso,
    now: async () => marketingOk({ instant: iso() }),
    localDate: async () => marketingOk({ date: marketingGulfDate(iso()) }),
  };
}
