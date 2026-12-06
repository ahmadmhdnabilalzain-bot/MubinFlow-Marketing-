import { describe, expect, it } from "vitest";
import { MARKETING_AGENTS, MARKETING_ARTIFACTS } from "../src/marketing-org";
import {
  MARKETING_LIFECYCLE,
  MARKETING_ORDER,
} from "../src/marketing-lifecycle";
import {
  MARKETING_ACTION_CLASSES,
  MARKETING_NEVER,
  MARKETING_STANDING_RELEASES,
  MarketingActionClassId,
  MarketingActionKind,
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
  it("each row's stage lists the row in its order", () => {
    const order = MARKETING_ORDER as Record<string, readonly string[]>;
    for (const [id, row] of Object.entries(MARKETING_LIFECYCLE)) {
      expect(order[row.stage]).toContain(id);
    }
  });
});
