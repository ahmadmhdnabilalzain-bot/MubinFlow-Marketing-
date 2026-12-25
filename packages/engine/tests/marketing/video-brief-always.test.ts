// A video always has its video-brief before it is made or released,
// whatever services the client's scope names.
import { describe, expect, it } from "vitest";
import { marketingCanStart } from "../../src/marketing/gates";

const PERIOD = "2026-12-01-31d";
/** A scope with no service but the ones every client has. */
const scope = ["always"];
const doc = (artifact: string, status = "signed-off") => ({ artifact,
  version: 1, status, period: PERIOD, key: "rim_202612_001",
  clientApproved: false });
const MADE = ["creative-brief", "production-plan", "rough-cut",
  "grade-pass", "sound-pass", "copy-deliverable"].map((a) => doc(a));
const start = (artifact: string, have: unknown[], conditions: string[]) =>
  marketingCanStart(artifact as never, have as never, { scope,
    period: PERIOD, conditions, key: "rim_202612_001" } as never);
const needs = (r: ReturnType<typeof start>) => r.ok ? []
  : r.missing.map((m) => m.artifact);

describe("a video and its video-brief", () => {
  it("can start the brief without organic social in the scope", () => {
    const r = start("video-brief", [], []);
    expect(r.ok ? "" : r.code).not.toBe("out-of-scope");
  });
  it("plans no video before its brief is signed off", () => {
    const r = start("production-plan", [doc("creative-brief")],
      ["piece-is-video"]);
    expect(needs(r)).toContain("video-brief");
  });
  it("finishes no video for release without its brief", () => {
    const r = start("video-deliverable", MADE, []);
    expect(needs(r)).toContain("video-brief");
  });
});
