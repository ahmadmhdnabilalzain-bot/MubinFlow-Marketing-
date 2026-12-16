// org/intake-fields.json (read by tools/lib/intake-gate.mjs) and the
// contract's floor and scenarios must never differ.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  MARKETING_INTAKE_FLOOR, MARKETING_INTAKE_SCENARIOS,
} from "@payroll/contract";

describe("the floor of the intake chat", () => {
  it("is the same in the contract and in org/intake-fields.json", () => {
    const org = JSON.parse(readFileSync(new URL(
      "../../../../../org/intake-fields.json", import.meta.url), "utf8"));
    expect(org.floor).toEqual([...MARKETING_INTAKE_FLOOR]);
    expect(org.scenarios).toEqual([...MARKETING_INTAKE_SCENARIOS]);
  });
});
