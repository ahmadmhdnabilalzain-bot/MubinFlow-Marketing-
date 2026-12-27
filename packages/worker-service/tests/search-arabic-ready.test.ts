// LEDGER 5bf: Arabic only is sold only when everything the order says
// has gated Arabic, the weekly notes included.
import { describe, expect, it, vi } from "vitest";

const shown = vi.hoisted(() => ({ weekly: false }));
// no search line is held; every other group stays as filed
vi.mock("../../../org/client-arabic/held.json", async (real) => {
  const m = await real<{ default: { lines: object } }>();
  return { default: { lines: { ...m.default.lines, search: {} } } };
});
vi.mock("@payroll/contract", async (real) => ({
  ...await real<typeof import("@payroll/contract")>(),
  marketingClientArabicShown: (g: string) =>
    g !== "search-weekly" || shown.weekly }));

import { arabicAloneReady } from "../src/search-set";

describe("Arabic only", () => {
  it("waits for the weekly notes' Arabic too", () => {
    expect(arabicAloneReady()).toBe(false);
    shown.weekly = true;
    expect(arabicAloneReady()).toBe(true);
  });
});
