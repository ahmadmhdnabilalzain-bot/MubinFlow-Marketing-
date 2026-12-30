import { describe, expect, it } from "vitest";
import { MarketingCouncilRecord } from "../src/marketing-art-council-record";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("council-record");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingCouncilRecord, withPath(good, p, v));
const members = good.body.members as { id: string; vendor: string }[];

describe("council-record", () => {
  it("accepts the pack's example", () => {
    const r = MarketingCouncilRecord.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["two members only", "body.members", members.slice(0, 2),
      "body.members"],
    ["one model only", "body.members",
      members.map((m) => ({ ...m, model: "claude-sonnet-5-5" })),
      "body.members"],
    ["a third model claimed that is not there",
      "body.timing.thirdVendor", "different-vendor",
      "body.timing.thirdVendor"],
    ["four concepts returned", "body.five", good.body.five.slice(0, 4),
      "body.five"],
    ["a concept with no draft row", "body.five.0", "ghost", "body.five.0"],
    ["a concept backed only by its drafter", "body.drafts.0.backedBy",
      ["claude-lead"], "body.drafts"],
    ["a member with no notes", "body.notes", good.body.notes.slice(0, 2),
      "body.notes"],
    ["a document not built from the intake", "envelope.builtFrom",
      [{ artifact: "brand-guidelines", version: 1 }],
      "envelope.builtFrom"],
  ] as [string, string, unknown, string][])("rejects %s", (_n, p, v, at) => {
    expect(path(p, v)).toBe(at);
  });
  // a council has no time limit (5dp): the record keeps a longer run
  it("records a run longer than five minutes", () => {
    expect(path("body.timing.seconds", 3_000)).toBe("");
  });
});
