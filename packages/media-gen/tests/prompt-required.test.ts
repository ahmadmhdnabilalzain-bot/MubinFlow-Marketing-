// The elements a Nano Banana 3 request cannot go without (read
// 2026-12-21, still-requests.md): the aspect ratio, the light and a
// role for every reference. A request missing one is flagged by the
// builder before any call. Stand-in specs only; nothing is generated.
import { describe, expect, it } from "vitest";
import { buildPrompt } from "../src/prompt-build";
import type { PictureSpec, Ref } from "../src/prompt-types";
import { codes, pic } from "./prompt-kit";

type Over = { [K in keyof PictureSpec]?: PictureSpec[K] | undefined };
const spec = (o: Over = {}) => ({ ...pic(), ...o }) as PictureSpec;
const flagged = (o: Over) => codes(buildPrompt(spec(o)), "refusals");

describe("required elements of a Nano Banana 3 request", () => {
  it("passes a request that has all three", () => {
    const r = buildPrompt(spec());
    expect(r.ok).toBe(true);
  });
  it("flags a missing aspect ratio", () => {
    expect(flagged({ aspect: "" })).toContain("aspect");
    expect(flagged({ aspect: "tall" })).toContain("aspect");
    expect(flagged({ aspect: undefined })).toContain("aspect");
  });
  it("accepts auto and any ratio written n:n", () => {
    for (const a of ["auto", "4:5", "21:9", "1:8"]) {
      expect(buildPrompt(spec({ aspect: a })).ok).toBe(true);
    }
  });
  it("flags a photograph with no light", () => {
    expect(flagged({ light: undefined })).toContain("light");
    expect(flagged({ light: "  " })).toContain("light");
    expect(flagged({ kind: "person", light: undefined, refs: [] }))
      .toContain("light");
  });
  it("does not ask light of an illustration", () => {
    const r = buildPrompt(spec({ kind: "illustration",
      light: undefined, refs: [], keep: [] }));
    expect(r.ok).toBe(true);
  });
  it("flags a reference with no role", () => {
    const bad = { tag: "@Image 1", kind: "image", use: "the tin's shape",
      role: undefined } as unknown as Ref;
    const empty = { ...bad, role: "" } as unknown as Ref;
    expect(flagged({ refs: [bad] })).toContain("ref-role");
    expect(flagged({ refs: [empty] })).toContain("ref-role");
  });
  it("says which element is missing", () => {
    const r = buildPrompt(spec({ light: undefined, aspect: "" }));
    expect(r.ok).toBe(false);
    if (!r.ok) {
      const at = r.refusals.map((x) => x.where);
      expect(at).toContain("aspect");
      expect(at).toContain("light");
    }
  });
});

describe("the new rules in the written prompt", () => {
  it("ends an edit with what stays", () => {
    const r = buildPrompt(spec({ kind: "edit", change: "the wall to "
      + "warm cream", keep: ["the tin's shape, lid and label"] }));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.prompt).toContain("Keep unchanged: the tin's shape");
      expect(r.fields.aspect_ratio).toBe("9:16");
    }
  });
  it("carries texture details when given", () => {
    const r = buildPrompt(spec({ kind: "person", refs: [], keep: [],
      details: "visible skin pores and natural fabric weave" }));
    expect(r.ok && r.prompt).toContain("Visible skin pores");
  });
  it("still refuses words in the picture, Arabic or English", () => {
    expect(flagged({ words: "an Arabic line and an English line" }))
      .toContain("words-in-picture");
  });
});
