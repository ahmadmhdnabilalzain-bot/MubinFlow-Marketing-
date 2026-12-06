// A clock that is set and moved by hand. The port has `now` and
// `localDate` only; the hands are on `test`, which no service gets.
import {
  marketingGulfDate, marketingOk, marketingRefuse,
  type MarketingClock,
} from "../ports";

/** The hands of the test clock. */
export interface MarketingClockHands {
  /** Sets the instant. */
  set(instant: string): void;
  /** Moves the instant on by milliseconds. */
  advance(ms: number): void;
  /** The instant now, without waiting. */
  peek(): string;
}

/** The test clock: its port, and its hands. */
export type MarketingTestClock = {
  port: MarketingClock; test: MarketingClockHands;
};

/** Makes a clock that starts at `start`. */
export function marketingTestClock(
  start = "2026-12-06T09:00:00.000Z",
): MarketingTestClock {
  let ms = Date.parse(start);
  const iso = () => new Date(ms).toISOString();
  const test: MarketingClockHands = {
    set(instant) {
      const t = Date.parse(instant);
      if (!Number.isNaN(t)) ms = t;
    },
    advance(by) {
      if (Number.isFinite(by)) ms += by;
    },
    peek: iso,
  };
  const port: MarketingClock = {
    now: async () => Number.isNaN(ms)
      ? marketingRefuse("unavailable", "the clock is not set")
      : marketingOk({ instant: iso() }),
    localDate: async () => Number.isNaN(ms)
      ? marketingRefuse("unavailable", "the clock is not set")
      : marketingOk({ date: marketingGulfDate(iso()) }),
  };
  return { port, test };
}
