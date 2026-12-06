import { describe, expect, it } from "vitest";
import {
  MarketingAccessChecklist,
} from "../src/marketing-art-access-checklist";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("access-checklist");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingAccessChecklist, withPath(good, p, v));

describe("access-checklist", () => {
  it("accepts the pack's example", () => {
    const r = MarketingAccessChecklist.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["no platform blocks", "body.platformAccess", []],
    ["a method outside the list", "body.platformAccess.0.method", "login"],
    ["an access date in words", "body.rulesForThisClient.accessDueBy",
      "mid December"],
    ["a status that needs a date", "body.platformAccess.0.status",
      { state: "granted" }],
    ["a date on a status that has none", "body.platformAccess.1.status",
      { state: "blocked", date: "2026-12-07" }],
    ["a missing offboarding", "body.offboarding", undefined],
    ["an exception that is not dated", "body.exceptions.0.date", "today"],
  ])("rejects %s, at its path", (_n, p, value) => {
    const want = p === "body.platformAccess.0.status"
      || p === "body.platformAccess.1.status" ? `${p}.date` : p;
    expect(path(p, value)).toBe(want);
  });
});
