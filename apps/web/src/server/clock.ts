import type { MarketingClock } from "@payroll/marketing/marketing";

/** The clock of the machine; the Gulf date is four hours ahead. */
export function realClock(): MarketingClock {
  return {
    now: async () => ({ ok: true as const,
      instant: new Date().toISOString() }),
    localDate: async () => ({ ok: true as const, date: new Date(
      Date.now() + 4 * 3_600_000).toISOString().slice(0, 10) }),
  };
}
