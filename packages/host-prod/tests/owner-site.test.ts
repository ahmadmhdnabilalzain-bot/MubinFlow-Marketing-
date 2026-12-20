// LEDGER 4cg: client work waits until the build is done.
import { describe, expect, it } from "vitest";
import gate from "../../../org/gate.json" with { type: "json" };
import { ownerSiteGate } from "../src/owner-site";

const BUILDING = { ownerSiteFirst: "building", ownerSiteClient: "own" };

describe("4cg: the owner's site goes first", () => {
  it("4cg: refuses a client's walk while the build runs", () => {
    const r = ownerSiteGate("acme-co", BUILDING);
    expect(r.ok).toBe(false);
    expect(r.ok ? "" : r.message).toMatch(/4cg/);
  });
  it("4cg: lets the owner's own site walk while the build runs", () => {
    expect(ownerSiteGate("own", BUILDING).ok).toBe(true);
  });
  it("4cg: a missing or misspelt flag keeps client work shut", () => {
    expect(ownerSiteGate("acme-co", {}).ok).toBe(false);
    expect(ownerSiteGate("acme-co", { ownerSiteFirst: "Done" }).ok)
      .toBe(false);
  });
  it("4cg: opens for every client once the flag says done", () => {
    expect(ownerSiteGate("acme-co", { ownerSiteFirst: "done" }).ok)
      .toBe(true);
  });
  it("4cg: the real gate file shuts client work today", () => {
    expect(gate.ownerSiteFirst).toBe("building");
    expect(ownerSiteGate("acme-co").ok).toBe(false);
  });
});
