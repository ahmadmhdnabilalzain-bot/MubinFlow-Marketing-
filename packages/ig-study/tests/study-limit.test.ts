import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { recordedSource, studyAndReport } from "../src";
import { NOW, rig } from "./kit";

function small(n: number) {
  const r = rig();
  const source = recordedSource(r.fx.posts.slice(0, n), 5);
  return { r, seams: { ...r.seams, source } };
}

describe("studying with the recent-posts limit", () => {
  it("studies all 12 posts of a small account and says so", async () => {
    const { r, seams } = small(12);
    const run = await studyAndReport(seams, { handle: "rivala",
      role: "rival", workDir: r.work, now: NOW });
    expect(run.account.pieces).toHaveLength(12);
    expect(readFileSync(run.report, "utf8"))
      .toContain("Posts studied: all 12 posts");
  }, 240000);
  it("keeps only the newest when the limit is lower", async () => {
    const { r, seams } = small(12);
    const run = await studyAndReport(seams, { handle: "rivala",
      role: "rival", workDir: r.work, now: NOW, limit: 4 });
    expect(run.account.pieces.map((p) => p.post.id))
      .toEqual(["rivala_00", "rivala_01", "rivala_02", "rivala_03"]);
    expect(readFileSync(run.report, "utf8"))
      .toContain("Posts studied: the 4 most recent posts (from ");
  }, 240000);
});
