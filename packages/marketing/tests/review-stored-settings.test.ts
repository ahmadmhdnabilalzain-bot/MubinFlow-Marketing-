// LEDGER 4k: settings stored with more than two attempts read as two,
// with a line in the log; a new write over two is refused.
import { describe, expect, it, vi } from "vitest";
import { MarketingOperatorSettingsRecord } from "@payroll/contract";
import { marketingFixture } from "../src/marketing";
import { marketingStoreOps } from "../src/marketing/memory/store-ops";
import { marketingStoredSettings }
  from "../src/marketing/services/settings";

const fixture = marketingFixture("operator-settings") as never;
const stored = { version: 1, changedAt: "2026-12-01T09:00:00Z",
  changedBy: { userId: "op", name: "Op", role: "operator" },
  settings: { ...(fixture as object), attemptsPerStep: 5,
    masterKeptDays: 45 } };
const ops = (record: unknown) => {
  const data = new Map([["operator-settings",
    new Map([["1", { version: 1, record }]])]]);
  return marketingStoreOps(() => data as never);
};

describe("settings stored over two attempts", () => {
  it("read as two, the rest kept, and a line logged", async () => {
    const log = vi.spyOn(console, "warn").mockImplementation(() => {});
    const read = marketingStoredSettings(ops(stored), "operator", fixture);
    const got = await read();
    expect([got.attemptsPerStep, got.masterKeptDays]).toEqual([2, 45]);
    expect(log).toHaveBeenCalledWith(expect.stringContaining('"stored":5'));
    log.mockRestore();
  });
  it("planted, a new write over two is refused", async () => {
    expect(MarketingOperatorSettingsRecord.safeParse(stored).success)
      .toBe(false);
    const got = await ops(stored).create("operator", "operator-settings",
      { ...stored, version: 2 } as never);
    expect(got).toMatchObject({ ok: false, code: "invalid-record" });
  });
});
