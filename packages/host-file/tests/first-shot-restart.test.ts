// The waste log survives a restart: written through one host, read
// back through a new one opened on the same folder (LEDGER 4eb).
import { describe, expect, it } from "vitest";
import {
  marketingFirstShotReport, marketingStoreShotLedger,
} from "@payroll/marketing/marketing";
import { openFileHost } from "../src";
import { tempDir } from "./kit";

const A = "demo-bakery";
const row = (asset: string, attempt: number) => ({ client: A,
  piece: "k1", asset, attempt, agent: "generation-specialist",
  service: "marketing", kind: "picture", estimate: 80_000, cost: 0,
  outcome: "pending" as const, at: "2026-12-11T09:00:00Z" });

async function open(dir: string) {
  const r = await openFileHost(dir, { allowInsideRepository: true });
  if (!r.ok) throw new Error(r.message);
  return r.host;
}

describe("the waste log in the file host", () => {
  it("writes, restarts and reads the same rows", async () => {
    const dir = await tempDir();
    const one = await open(dir);
    const log = marketingStoreShotLedger(one.ports.store);
    await log.put(row("still-one", 1));
    await log.put(row("still-two", 1));
    expect(await log.settle(A, "k1", "still-one", 1,
      { outcome: "waste", cost: 40_000, cause: "brief-gap" })).toBe(true);
    expect(await log.settle(A, "k1", "nope", 1,
      { outcome: "used", cost: 1 })).toBe(false);
    await one.close();
    const two = await open(dir);
    const back = await marketingStoreShotLedger(two.ports.store).list();
    expect(back).toMatchObject([
      { asset: "still-one", outcome: "waste", cost: 40_000,
        cause: "brief-gap" },
      { asset: "still-two", outcome: "pending" }]);
    expect(marketingFirstShotReport(back).wasteByCause)
      .toEqual({ "brief-gap": { count: 1, micros: 40_000 } });
    await two.close();
  });
});
