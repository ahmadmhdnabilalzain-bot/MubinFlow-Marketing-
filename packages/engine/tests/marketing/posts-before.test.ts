// The posts document comes from the order's own road: none of the three
// documents that take it can start before the road has filed it.
import { describe, expect, it } from "vitest";
import { MARKETING_LIFECYCLE } from "@payroll/contract";
import { marketingCanStart } from "../../src/marketing/gates";
import { FULL_SCOPE } from "./walkthrough-kit";

const have = (artifact: string, status = "released") => ({ artifact,
  version: 1, status, clientApproved: true, period: "2026-12-01-31d",
  key: "a" });

const start = (id: keyof typeof MARKETING_LIFECYCLE, copy?: string) => {
  const needs = (MARKETING_LIFECYCLE[id] as unknown as
    { needs: { artifact: string }[] }).needs.map((n) => n.artifact)
    .filter((a) => a !== "copy-deliverable");
  const docs = [...needs.map((a) => have(a)),
    ...(copy ? [have("copy-deliverable", copy)] : [])];
  return marketingCanStart(id as never, docs as never, { key: "a",
    scope: FULL_SCOPE, period: "2026-12-01-31d",
    conditions: [] } as never);
};

/** The needs the gate says are unmet; [] only where it may start. */
const missed = (r: ReturnType<typeof start>) => {
  if (r.ok) return [];
  expect(r.code).toBe("needs-missing");
  return r.missing.map((m) => m.artifact);
};

describe("what takes the posts document waits for it", () => {
  for (const id of ["publishing-log", "campaign-build"] as const) {
    it(`${id} takes it signed, never a draft`, () => {
      expect(missed(start(id))).toEqual(["copy-deliverable"]);
      expect(missed(start(id, "draft"))).toEqual(["copy-deliverable"]);
      expect(start(id, "signed-off").ok).toBe(true);
    });
  }
  it("video-brief takes its draft", () => {
    expect(missed(start("video-brief"))).toEqual(["copy-deliverable"]);
    expect(start("video-brief", "draft").ok).toBe(true);
  });
});
