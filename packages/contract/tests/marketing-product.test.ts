import { describe, expect, it } from "vitest";
import { MARKETING_ARTIFACTS } from "../src/marketing-org";
import {
  MARKETING_ACTION_CLASSES,
  MARKETING_STANDING_RELEASES,
} from "../src/marketing-policy";
import {
  MARKETING_SCREENS,
  MARKETING_SERVICES,
  MarketingServiceId,
} from "../src/marketing-product";

const artifactIds: string[] = MARKETING_ARTIFACTS.map((a) => a.id);

describe("generated services", () => {
  it("lists the services in the enum, with agency-only unavailable", () => {
    expect([...MarketingServiceId.options].sort()).toEqual(
      MARKETING_SERVICES.map((s) => s.id as string).sort());
    const agency = MARKETING_SERVICES.find((s) => s.id === "agency-only")!;
    expect(agency.available).toBe(false);
  });
  it("covers every artifact in exactly one service", () => {
    const all: string[] = MARKETING_SERVICES.flatMap(
      (s) => [...s.artifacts]);
    expect([...all].sort()).toEqual([...artifactIds].sort());
  });
  it("an artifact is outside the product only in agency-only", () => {
    for (const s of MARKETING_SERVICES) {
      for (const id of s.artifacts) {
        const a = MARKETING_ARTIFACTS.find((x) => x.id === id)!;
        expect(a.inProduct).toBe(s.id !== "agency-only");
      }
    }
  });
});

describe("generated screens", () => {
  const classes: string[] = MARKETING_ACTION_CLASSES.map((c) => c.id);
  const standing: string[] = MARKETING_STANDING_RELEASES.map((s) => s.id);
  it("has the five screens", () => {
    expect(Object.keys(MARKETING_SCREENS).sort()).toEqual(
      ["batch", "flagged", "link", "plan", "switch"]);
  });
  it("the plan names known documents and standing releases", () => {
    for (const d of MARKETING_SCREENS.plan.documents) {
      expect(artifactIds).toContain(d.artifact);
    }
    for (const s of MARKETING_SCREENS.plan.standing) {
      expect(standing).toContain(s);
    }
  });
  it("the batch names known documents and classes", () => {
    for (const d of MARKETING_SCREENS.batch.documents) {
      expect(artifactIds).toContain(d);
    }
    for (const a of MARKETING_SCREENS.batch.actions) {
      expect(classes).toContain(a);
    }
  });
  it("the switch is level 1 on and level 2 off, on by default", () => {
    expect(MARKETING_SCREENS.switch).toMatchObject(
      { on: 1, off: 2, default: "on" });
  });
});
