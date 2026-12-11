// Seedream dialect: stand-in specs, no model call.
import { describe, expect, it } from "vitest";
import { buildPrompt } from "../src/prompt-build";
import type { PictureSpec } from "../src/prompt-types";
import { pic } from "./prompt-kit";

const ok = (o: Partial<PictureSpec>) => {
  const r = buildPrompt(pic({ family: "seedream", ...o }));
  if (!r.ok) throw new Error(JSON.stringify(r.refusals));
  return r;
};

describe("seedream dialect", () => {
  it("writes a character sheet as a whole sentence on one line", () => {
    const r = ok({ kind: "character-sheet", refs: [], keep: [],
      subject: "a baker in a white apron",
      scene: "on a plain grey ground" });
    expect(r.prompt).toContain("A character sheet of a baker in a "
      + "white apron: front, side and back views");
    expect(r.prompt).not.toContain("\n");
    expect(r.fields.aspect_ratio).toBe("9:16");
  });
  it("an edit names its change and what stays", () => {
    const r = ok({ kind: "edit", change: "the lid is gold" });
    expect(r.prompt).toContain("Change only: the lid is gold. Keep "
      + "everything else unchanged.");
    expect(r.prompt).toContain("Keep: the tin's shape");
  });
  it("binds a reference by its tag and what to take from it", () => {
    const r = ok({ kind: "edit", change: "the lid is gold" });
    expect(r.prompt).toContain("@Image 1");
  });
  it("is not asked for a product and says where to send it", () => {
    const r = buildPrompt(pic({ family: "seedream", kind: "product" }));
    expect(r.ok).toBe(false);
  });
  it("asks for no lettering instead of for words", () => {
    expect(ok({ kind: "edit", change: "the lid is gold" }).prompt)
      .toContain("No lettering, no logos.");
  });
});
