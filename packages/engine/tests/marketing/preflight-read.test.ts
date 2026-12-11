import { describe, expect, it } from "vitest";
import {
  marketingPreflightEndorsement,
  marketingPreflightPolicy, marketingPreflightRead,
  type PreflightReader,
} from "../../src/marketing";

const today = "2026-12-10";
const permit = { number: "AP-1", expiresOn: "2027-12-01" };
const buried = `${"Loved it. ".repeat(20)}#ad`;
const run = (g: unknown[]) => ({ outcome: "read" as const,
  gates: g as never });
const say = (clear: boolean, why = "ok"): PreflightReader =>
  async () => ({ clear, why });

describe("the blind reader step", () => {
  const gate = marketingPreflightEndorsement({ text: buried, today,
    return: "paid", permit });
  it("passes a read finding the reader clears", async () => {
    const r = await marketingPreflightRead(run([gate]), say(true));
    expect(r.outcome).toBe("pass");
    expect(r.readings).toHaveLength(1);
    expect(r.readings[0]!.rule).toBe("disclosure-far-down");
  });
  it("holds on stop, on a throw and on a missing answer", async () => {
    for (const reader of [say(false, "unclear"),
      (async () => { throw new Error("no answer"); }) as PreflightReader]) {
      const r = await marketingPreflightRead(run([gate]), reader);
      expect(r.outcome).toBe("hold");
      expect(r.held[0]!.reason).toMatch(/Held:/);
    }
  });
  it("never reads a hold, and never lets a reader clear one", async () => {
    const hold = marketingPreflightEndorsement({ text: "#ad", today,
      return: "unknown", permit });
    let asked = 0;
    const r = await marketingPreflightRead(run([hold, gate]),
      async () => { asked++; return { clear: true, why: "x" }; });
    expect(r.outcome).toBe("hold");
    expect(asked).toBe(0);
  });
  it("rules on a restricted topic", async () => {
    const g = marketingPreflightPolicy({ text: "Win in our raffle",
      today });
    const r = await marketingPreflightRead(run([g]), say(true));
    expect(r.readings[0]!.rule).toBe("sector-for-a-reader");
    expect(r.outcome).toBe("pass");
  });
});
