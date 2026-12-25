// LEDGER 5bf: Arabic only is sold only when everything the order says
// has gated Arabic, the weekly notes included.
import { describe, expect, it, vi } from "vitest";

const shown = vi.hoisted(() => ({ weekly: false }));
vi.mock("../../../org/client-arabic/held.json",
  () => ({ default: { lines: { search: {} } } }));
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
