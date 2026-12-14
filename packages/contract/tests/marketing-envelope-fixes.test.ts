import { describe, expect, it } from "vitest";
import { z } from "zod";
import { marketingArtifact } from "../src/marketing-envelope";

const Body = z.object({ x: z.string() });
const FIX = { artifact: "video-deliverable", point: "skin-too-warm" };
const base = {
  client: "Test Clinic",
  date: "2026-12-06",
  status: "draft",
  builtFrom: [{ artifact: "rough-cut", version: 1 }],
  reviews: [],
  openItems: [],
  handOff: [{ to: "film-editor", next: "Review" }],
};
const grade = (env: object) => ({ envelope: { ...base, artifact:
  "grade-pass", author: "colourist", version: 1, ...env }, body: { x: "y" } });

function paths(schema: z.ZodType, value: unknown): string[] {
  const r = schema.safeParse(value);
  return r.success ? [] : r.error.issues.map((i) => i.path.join("."));
}

describe("a fix pass names the open item it answers", () => {
  const Grade = marketingArtifact("grade-pass", Body);
  it("needs no fixes on its first version", () => {
    expect(paths(Grade, grade({}))).toEqual([]);
  });
  it("needs a fix on a second version", () => {
    expect(paths(Grade, grade({ version: 2,
      builtFrom: [{ artifact: "grade-pass", version: 1 }] })))
      .toEqual(["envelope.fixes"]);
  });
  it("accepts a second version that names its open item", () => {
    expect(paths(Grade, grade({ version: 2, fixes: [FIX],
      builtFrom: [{ artifact: "grade-pass", version: 1 }] }))).toEqual([]);
  });
  it("holds for the sound designer and the compositor", () => {
    for (const [id, author] of [["sound-pass", "sound-designer"],
      ["composite-pass", "compositor"]] as const) {
      const S = marketingArtifact(id, Body);
      const doc = { envelope: { ...base, artifact: id, author, version: 2,
        builtFrom: [{ artifact: id, version: 1 }] }, body: { x: "y" } };
      expect(paths(S, doc)).toEqual(["envelope.fixes"]);
    }
  });
  it("is refused on a document that is not a pass", () => {
    const Brief = marketingArtifact("client-brief", Body);
    const doc = { envelope: { ...base, artifact: "client-brief",
      author: "client-onboarding", version: 1, builtFrom: [],
      fixes: [FIX], handOff: [{ to: "all", next: "Read" }] },
    body: { x: "y" } };
    expect(paths(Brief, doc)).toContain("envelope.fixes");
  });
  it("refuses an empty list and a bad point id", () => {
    expect(paths(Grade, grade({ fixes: [] }))).toContain("envelope.fixes");
    expect(paths(Grade, grade({ fixes: [{ ...FIX, point: "Bad Id" }] })))
      .toContain("envelope.fixes.0.point");
  });
});
