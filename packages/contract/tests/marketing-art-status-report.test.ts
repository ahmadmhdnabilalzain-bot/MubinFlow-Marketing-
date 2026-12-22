import { describe, expect, it } from "vitest";
import {
  MarketingStatusReport,
} from "../src/marketing-art-status-report";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("status-report");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingStatusReport, withPath(good, p, v));

describe("status-report", () => {
  it("accepts the pack's example", () => {
    const r = MarketingStatusReport.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing colour", "body.overall.colour", undefined],
    ["a colour in words", "body.overall.colour", "orange"],
    ["an issue time without a time", "body.overall.issued", "2027-03-01"],
    ["a committed date in words", "body.overall.committedDate",
      "Monday 1 March"],
    ["a percent over 100", "body.overall.buffer.percentConsumed", 175],
    ["an owner that is a role", "body.redAndAmberItems.0.owner",
      "Copywriter"],
    ["a cause outside the playbook", "body.redAndAmberItems.0.cause",
      "bad luck"],
    ["an impact that is words", "body.redAndAmberItems.0.impactDays",
      "two days"],
    ["an escalation level of 4", "body.redAndAmberItems.0.escalationLevel",
      4],
    ["figures for a class under ten items",
      "body.progress.cycleTimeByClass.1.medianDays", 2.5],
    ["a capacity entry under 90", "body.progress.capacityAbove90",
      [{ agent: "copywriter", percent: 86 }]],
    ["a period ending before it starts", "body.period.to", "2027-02-01"],
  ])("rejects %s, at its path", (_n, p, value) => {
    const want = p === "body.progress.capacityAbove90"
      ? `${p}.0.percent` : p;
    expect(path(p, value)).toBe(want);
  });
  it.each([
    ["two milestones", "body.progress.milestones",
      [{ name: "a", date: "2027-03-02" }, { name: "b", date: "2027-03-03" }]],
  ])("takes %s: no limit (4za)", (_n, p, value) => {
    expect(path(p, value)).toBe("");
  });
});
