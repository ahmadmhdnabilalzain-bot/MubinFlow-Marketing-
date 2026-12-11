import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { ClvOutput, atRisk, summarise } from "../src";

const raw = JSON.parse(readFileSync(
  new URL("./fixtures/result.json", import.meta.url), "utf8"));
const result = ClvOutput.parse(raw);

describe("fixture result", () => {
  it("passes the output schema", () => {
    expect(result.version).toBe(1);
    expect(result.segments.length).toBeGreaterThan(0);
  });

  it("rejects a probability outside 0 to 1", () => {
    const bad = structuredClone(raw);
    bad.customers[0].probabilityAlive = 1.4;
    expect(ClvOutput.safeParse(bad).success).toBe(false);
  });
});

describe("summarise", () => {
  it("says what the money is and what it leaves out", () => {
    const text = summarise(result).join(" ");
    expect(text).toContain("AED");
    expect(text).toContain("New customers are not counted");
    expect(text).toContain("not discounted");
  });

  it("leads with a warning when the result is not trustworthy", () => {
    const weak = structuredClone(result);
    weak.trust = { level: "do_not_trust", reasons: ["Too few weeks."] };
    expect(summarise(weak)[0]).toMatch(/^Do not act on this yet/);
    expect(summarise(result)[0]).not.toMatch(/Do not act/);
  });
});

describe("atRisk", () => {
  it("lists repeat buyers who have probably left, most orders first", () => {
    const r = structuredClone(result);
    const base = r.customers[0]!;
    r.customers = [
      { ...base, customerId: "a", frequency: 2, probabilityAlive: 0.2 },
      { ...base, customerId: "b", frequency: 6, probabilityAlive: 0.3 },
      { ...base, customerId: "c", frequency: 9, probabilityAlive: 0.9 },
      { ...base, customerId: "d", frequency: 0, probabilityAlive: 0.1 },
    ];
    expect(atRisk(r).map((c) => c.customerId)).toEqual(["b", "a"]);
  });
});
