// The road's clock: one instant that both the host's clock port and
// the queue read, moved by the test, never by waiting.
import type { MarketingClock } from "@payroll/marketing/marketing";

export type Time = MarketingClock & {
  set(iso: string): void; advanceHours(h: number): void;
  ms(): number; iso(): string;
};

export function makeTime(startIso: string): Time {
  let t = Date.parse(startIso);
  const gulf = () => new Date(t + 4 * 3_600_000).toISOString().slice(0, 10);
  return {
    now: async () => ({ ok: true as const,
      instant: new Date(t).toISOString() }),
    localDate: async () => ({ ok: true as const, date: gulf() }),
    set: (iso) => { t = Date.parse(iso); },
    advanceHours: (h) => { t += h * 3_600_000; },
    ms: () => t, iso: () => new Date(t).toISOString(),
  };
}
