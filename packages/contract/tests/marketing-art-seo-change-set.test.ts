import { describe, expect, it } from "vitest";
import { MarketingSeoChangeSet } from "../src/marketing-art-seo-change-set";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("seo-change-set");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingSeoChangeSet, withPath(good, p, v));

describe("seo-change-set", () => {
  it("accepts the pack's example", () => {
    const r = MarketingSeoChangeSet.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing launch owner", "body.scopeAndPurpose.appliedBy",
      undefined, "body.scopeAndPurpose.appliedBy"],
    ["a missing site", "body.scopeAndPurpose.site", undefined,
      "body.scopeAndPurpose.site"],
    ["a rollback decider who is not an owner",
      "body.checksAndRollback.rollbackDecidedBy", "boss",
      "body.checksAndRollback.rollbackDecidedBy"],
    ["a class not listed", "body.scopeAndPurpose.classes.0", "speedy",
      "body.scopeAndPurpose.classes.0"],
    ["a change id without CR", "body.changes.0.id", "C1",
      "body.changes.0.id"],
    ["an effort that is text", "body.changes.0.effort", "2 h",
      "body.changes.0.effort"],
    ["a status that is not 301 or 308", "body.redirects.0.status", 302,
      "body.redirects"],
    ["a field not listed", "body.fieldChanges.0.field", "meta",
      "body.fieldChanges.0.field"],
    ["a reason with no cluster or finding id",
      "body.fieldChanges.0.reason", "better",
      "body.fieldChanges.0.reason"],
    ["a window that ends before it starts", "body.measurement.windowEnd",
      "2026-01-01", "body.measurement.windowEnd"],
    ["an Arabic change without its gloss", "body.fieldChanges.3.gloss",
      undefined, "body.fieldChanges.3.gloss"],
    ["a field change for no change", "body.fieldChanges.0.changeId",
      "CR-09", "body.fieldChanges.0.changeId"],
    ["a redirect chain", "body.redirects",
      [{ oldUrl: "/a", newUrl: "/b", status: 301, reason: "x" },
        { oldUrl: "/b", newUrl: "/c", status: 301, reason: "x" }],
      "body.redirects.0.newUrl"],
  ])("rejects %s, at its path", (_n, p, value, want) => {
    expect(path(p, value)).toBe(want);
  });
  it.each([
    ["four samples instead of five", "body.templateRules.samples",
      ["a", "b", "c", "d"], "body.templateRules.samples"],
  ])("takes %s: no limit (4za)", (_n, p, value, want) => {
    expect(path(p, value)).toBe("");
  });
});
