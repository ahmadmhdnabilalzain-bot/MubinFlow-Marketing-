import { describe, expect, it } from "vitest";
import {
  MARKETING_ARTIFACTS,
  MARKETING_SCHEMA_PENDING,
  marketingSchemaFor,
} from "../src";
import { MARKETING_STAGE_ONBOARDING } from "../src/marketing-stage-onboarding";
import * as REGISTRY from "../src/marketing-registry";

const catalogue = MARKETING_ARTIFACTS.map((a) => a.id as string);

describe("registry", () => {
  it("registers the three pilot artifacts", () => {
    for (const id of ["client-brief", "marketing-strategy",
      "client-report"]) {
      expect(marketingSchemaFor(id)).toBeDefined();
    }
  });
  it("returns undefined for an unknown or pending id", () => {
    expect(marketingSchemaFor("nope")).toBeUndefined();
    expect(marketingSchemaFor("proposal")).toBeUndefined();
  });
  it("registers only catalogue ids", () => {
    const registered = catalogue.filter((id) => marketingSchemaFor(id));
    expect(registered.length).toBeGreaterThanOrEqual(3);
    for (const id of REGISTRY.MARKETING_REGISTERED_IDS) {
      expect(catalogue).toContain(id);
    }
  });
  it("registered plus pending equals the catalogue", () => {
    const all = [...REGISTRY.MARKETING_REGISTERED_IDS,
      ...MARKETING_SCHEMA_PENDING].sort();
    expect(all).toEqual([...catalogue].sort());
    const overlap = REGISTRY.MARKETING_REGISTERED_IDS.filter(
      (id) => (MARKETING_SCHEMA_PENDING as string[]).includes(id));
    expect(overlap).toEqual([]);
  });
  it("the stage maps hold no id twice", () => {
    expect(new Set(REGISTRY.MARKETING_REGISTERED_IDS).size)
      .toBe(REGISTRY.MARKETING_REGISTERED_IDS.length);
    expect(Object.keys(MARKETING_STAGE_ONBOARDING)).toContain(
      "client-brief");
  });
});
