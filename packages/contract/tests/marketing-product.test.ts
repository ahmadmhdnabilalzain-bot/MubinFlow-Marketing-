import { describe, expect, it } from "vitest";
import { MARKETING_ARTIFACTS } from "../src/marketing-org";
import {
  MARKETING_ACTION_CLASSES,
  MARKETING_STANDING_RELEASES,
} from "../src/marketing-policy";
import {
  MARKETING_SCREENS,
  MARKETING_SETTINGS,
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
  it("has the twenty screens, each with its person", () => {
    expect(Object.keys(MARKETING_SCREENS).sort()).toEqual(
      ["batch", "campaign", "change", "concepts", "flagged", "grant",
        "handover", "intake", "library", "link", "order", "plan", "queue",
        "recommendation", "setup", "status", "strategy", "switch", "terms",
        "top-up"]);
    const named: Record<string, string> = { flagged: "named-on-item",
      queue: "named-on-class", grant: "named-on-grant" };
    for (const [id, s] of Object.entries(MARKETING_SCREENS)) {
      expect(s.person).toBe(named[id] ?? "client");
    }
  });
  it("arabicCheck is on by default and the library only shows", () => {
    expect(MARKETING_SETTINGS.arabicCheck.default).toBe("on");
    expect(MARKETING_SETTINGS.arabicCheck.options).toEqual(["on", "off"]);
    expect(Object.keys(MARKETING_SCREENS.library)).not.toContain(
      "documents");
  });
  it("replies has no default and creates a plan release", () => {
    const r = MARKETING_SETTINGS.replies;
    expect(r.default).toBeNull();
    expect(MARKETING_SCREENS.plan.standing).toContain(r.creates);
  });
  it("every listed document names a known artifact and a when", () => {
    const whens = ["always", "in-scope", "new-or-major", "first-or-changed",
      "new-campaign"];
    const screens = [MARKETING_SCREENS.intake, MARKETING_SCREENS.setup,
      MARKETING_SCREENS.strategy, MARKETING_SCREENS.plan,
      MARKETING_SCREENS.batch, MARKETING_SCREENS.campaign,
      MARKETING_SCREENS.change];
    for (const sc of screens) {
      for (const d of sc.documents) {
        expect(artifactIds).toContain(d.artifact);
        expect(whens).toContain(d.when);
      }
    }
  });
  it("every service without documents is part of one with documents", () => {
    for (const s of MARKETING_SERVICES) {
      if (s.artifacts.length > 0) continue;
      const part = (s as { partOf?: string }).partOf;
      const whole = MARKETING_SERVICES.find((x) => x.id === part);
      expect(whole?.artifacts.length).toBeGreaterThan(0);
    }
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
    for (const a of MARKETING_SCREENS.batch.actions) {
      expect(classes).toContain(a);
    }
  });
  it("the switch is level 1 on and level 2 off, on by default", () => {
    expect(MARKETING_SCREENS.switch).toMatchObject(
      { on: 1, off: 2, default: "on" });
  });
});
