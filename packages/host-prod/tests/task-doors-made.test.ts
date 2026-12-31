// What makes a deliverable its own names its row: a good export of one
// profile, timeline or account leaves the other's stop open.
import { postUnitOf } from "@payroll/marketing-queue";
import { describe, expect, it } from "vitest";
import { rowNameOf } from "../src/work-names";

const finish = (input: Record<string, unknown>, act = "export") => ({
  kind: "finish-act", payload: { job: { piece: "reel-1", act,
    engine: "blender", key: "key-1" },
  run: { task: { period: "2026-12", jobNumber: "C-0001-J001" } },
  input: { piece: "reel-1", timeline: "c/other/aaaa.json", ...input } } });
const name = (i: Record<string, unknown>, act?: string) =>
  rowNameOf(finish(i, act));

describe("the name of a deliverable's row", () => {
  it("tells profiles apart, in any order of the list", () => {
    expect(name({ profile: "instagram.reel" }))
      .not.toBe(name({ profile: "tiktok.video" }));
    const pictures = (profiles: string[]) =>
      name({ profiles }, "export-picture");
    expect(pictures(["a.feed"])).not.toBe(pictures(["a.story"]));
    expect(pictures(["a.feed", "a.story"]))
      .toBe(pictures(["a.story", "a.feed"]));
  });

  it("tells two cuts apart, by their timelines", () => {
    expect(name({ timeline: "c/other/aaaa.json" }))
      .not.toBe(name({ timeline: "c/other/bbbb.json" }));
  });

  it("gives two accounts of one platform their own rows", () => {
    const post = (accountId: string) => rowNameOf(postUnitOf("c", {
      piece: "p1", platform: "instagram", accountId, order: "O-9",
      publishAt: "2026-12-08T09:00:00Z", fingerprint: "f", caption: "c",
      attempt: 0 }, 0));
    expect(post("a1")).not.toBe(post("a2"));
  });
});
