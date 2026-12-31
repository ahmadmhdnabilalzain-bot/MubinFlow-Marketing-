import { describe, expect, it } from "vitest";
import { MARKETING_AGENTS, MARKETING_ARTIFACTS } from "../src/marketing-org";
import {
  MARKETING_LIFECYCLE,
  MARKETING_ORDER,
} from "../src/marketing-lifecycle";
import { MARKETING_SERVICES } from "../src/marketing-product";
import {
  MARKETING_ACTION_CLASSES,
  MARKETING_NEVER,
  MARKETING_STANDING_RELEASES,
  MarketingActionClassId,
  MarketingActionKind,
  MarketingNeverPerson,
  MarketingReleasePerson,
} from "../src/marketing-policy";

const agents: string[] = MARKETING_AGENTS.map((a) => a.id);
const artifacts: string[] = MARKETING_ARTIFACTS.map((a) => a.id);
const unique = (ids: readonly string[]) => new Set(ids).size === ids.length;

describe("generated policy", () => {
  it("has unique ids and known owners", () => {
    expect(unique(MARKETING_ACTION_CLASSES.map((c) => c.id))).toBe(true);
    expect(unique(MARKETING_STANDING_RELEASES.map((s) => s.id))).toBe(true);
    expect(unique(MARKETING_NEVER.map((n) => n.id))).toBe(true);
    for (const c of MARKETING_ACTION_CLASSES) {
      expect([...agents, "all"]).toContain(c.owner);
    }
    for (const s of MARKETING_STANDING_RELEASES) {
      expect(agents).toContain(s.owner);
    }
  });
  it("the enums match the rows", () => {
    expect([...MarketingActionClassId.options].sort()).toEqual(
      MARKETING_ACTION_CLASSES.map((c) => c.id as string).sort());
    for (const c of MARKETING_ACTION_CLASSES) {
      expect(MarketingActionKind.options).toContain(c.kind);
    }
  });
  it("an action class names a standing release that exists", () => {
    const ids: string[] = MARKETING_STANDING_RELEASES.map((s) => s.id);
    for (const c of MARKETING_ACTION_CLASSES) {
      if (c.standing !== null) expect(ids).toContain(c.standing);
    }
  });
});

const OUTWARD = ["public", "paid", "sent-to-people", "live-change",
  "sent-to-client"];
const cells = (c: { level0: string; level1: string; level2: string }) =>
  [c.level0, c.level1, c.level2];

describe("generated policy: people and the product", () => {
  it("names a person exactly when a cell is not alone", () => {
    for (const c of MARKETING_ACTION_CLASSES) {
      const alone = cells(c).every((v) => v === "alone");
      if (alone) expect(c.person).toBeNull();
      else expect(MarketingReleasePerson.options).toContain(c.person);
      expect(typeof c.inProduct).toBe("boolean");
    }
  });
  it("shown-to-client is alone, has no person and is not outward", () => {
    const shown = MARKETING_ACTION_CLASSES.filter(
      (c) => c.kind === "shown-to-client");
    expect(shown.length).toBeGreaterThan(0);
    for (const c of shown) {
      expect(cells(c)).toEqual(["alone", "alone", "alone"]);
      expect(c.person).toBeNull();
      expect(c.standing).toBeNull();
    }
    expect(OUTWARD).not.toContain("shown-to-client");
  });
  it("nothing outward is alone at any level", () => {
    for (const c of MARKETING_ACTION_CLASSES) {
      if (OUTWARD.includes(c.kind)) expect(cells(c)).not.toContain("alone");
    }
  });
  it("a class in the product names a standing release in it", () => {
    for (const c of MARKETING_ACTION_CLASSES) {
      const s = MARKETING_STANDING_RELEASES.find((x) => x.id === c.standing);
      if (c.inProduct && s) expect(s.inProduct).toBe(true);
    }
  });
  it("every standing release in the product is named by a class", () => {
    const named = MARKETING_ACTION_CLASSES.map((c) => c.standing);
    for (const s of MARKETING_STANDING_RELEASES) {
      if (s.inProduct) expect(named).toContain(s.id);
      expect(typeof s.inProduct).toBe("boolean");
    }
  });
  it("asks the client for each paid act, at every level (5dw)", () => {
    const gone = ["budget-and-bid-limits", "budget-move-limits",
      "released-paid-plan"];
    const ids: string[] = MARKETING_STANDING_RELEASES.map((x) => x.id);
    for (const id of gone) expect(ids).not.toContain(id);
    for (const id of ["launch-or-unpause-campaign", "run-creative-in-paid",
      "send-boost-brief", "move-budget-between-channels",
      "optimise-bids-and-budgets", "run-ab-tests-in-test-reserve",
      "write-copy-inside-paid-plan"]) {
      const c = MARKETING_ACTION_CLASSES.find((x) => x.id === id)!;
      expect(cells(c), id).toEqual(["person", "person", "person"]);
      expect(c.standing, id).toBeNull();
      expect(c.person, id).toBe("client");
    }
  });
  it("every never-automatic item names a person", () => {
    for (const n of MARKETING_NEVER) {
      expect([...MarketingReleasePerson.options, "no-one"])
        .toContain(n.person);
      expect(MarketingNeverPerson.options).toContain(n.person);
    }
    expect(MARKETING_NEVER.some((n) => n.person === "no-one")).toBe(true);
  });
});

describe("generated lifecycle", () => {
  it("rows and order name catalogued artifacts only", () => {
    for (const [id, row] of Object.entries(MARKETING_LIFECYCLE)) {
      expect(artifacts).toContain(id);
      for (const n of row.needs) expect(artifacts).toContain(n.artifact);
    }
    for (const ids of Object.values(MARKETING_ORDER)) {
      for (const id of ids) expect(artifacts).toContain(id);
    }
  });
  it("each conditional need has an id and a valid condition", () => {
    const ids: string[] = [];
    const seen = new Map<string, string>();
    const services: string[] = MARKETING_SERVICES.map((x) => x.id);
    for (const row of Object.values(MARKETING_LIFECYCLE)) {
      const rows = "needsWhen" in row ? row.needsWhen : [];
      for (const n of rows) {
        ids.push(n.whenId);
        const cond = JSON.stringify([n.when, n.holdsWhen]);
        expect(seen.get(n.whenId) ?? cond).toBe(cond);
        seen.set(n.whenId, cond);
        if (!["agent", "plan", "client"].includes(n.holdsWhen as string)) {
          for (const x of n.holdsWhen) expect(services).toContain(x);
        }
      }
    }
    expect(ids.length).toBeGreaterThan(0);
  });
  it("each row's stage lists the row in its order", () => {
    const order = MARKETING_ORDER as Record<string, readonly string[]>;
    for (const [id, row] of Object.entries(MARKETING_LIFECYCLE)) {
      expect(order[row.stage]).toContain(id);
    }
  });
});
