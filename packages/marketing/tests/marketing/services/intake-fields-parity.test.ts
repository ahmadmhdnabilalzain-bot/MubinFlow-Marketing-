// org/intake-fields.json (read by tools/lib/intake-gate.mjs) and the
// contract's list of required fields must never differ.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  MARKETING_STANDARD_LEGAL_PAGES, MARKETING_WEBSITE_FIELDS,
} from "@payroll/contract";

describe("the required fields of the website service", () => {
  it("are the same in the contract and in org/intake-fields.json", () => {
    const org = JSON.parse(readFileSync(new URL(
      "../../../../../org/intake-fields.json", import.meta.url), "utf8"));
    expect(org.fields).toEqual(MARKETING_WEBSITE_FIELDS.map((s) => ({
      field: s.field,
      ...(s.onlyWithSite ? { onlyWithSite: true } : {}),
      ...(s.allowed ? { allowed: [...s.allowed] } : {}) })));
    expect(org.legalPages).toEqual([...MARKETING_STANDARD_LEGAL_PAGES]);
  });
});
