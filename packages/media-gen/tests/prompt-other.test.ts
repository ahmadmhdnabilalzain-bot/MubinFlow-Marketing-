// Picture prompts, the plain film families, the lint and the
// assembler. Stand-in specs only; nothing is sent anywhere.
import { describe, expect, it } from "vitest";
import { assemble, clause } from "../src/prompt-assemble";
import { buildPrompt } from "../src/prompt-build";
import { lintPrompt } from "../src/prompt-lint";
import { canon } from "../src/prompt-vocab";
import { codes, film, pic } from "./prompt-kit";

const ok = (r: ReturnType<typeof buildPrompt>) => {
  if (!r.ok) throw new Error(JSON.stringify(r.refusals));
  return r;
};

describe("Nano Banana 3 prompts", () => {
  it("writes the references, the scene and the clean zone", () => {
    const r = ok(buildPrompt(pic()));
    expect(r.family).toBe("nano-banana");
    expect(r.prompt).toContain("@Image 1 defines the appearance");
    expect(r.prompt).toContain("Create a product photograph");
    expect(r.prompt).toContain("The top third is plain warm cream");
    expect(r.fields).toEqual({ aspect_ratio: "9:16" });
  });
  it("writes a strict edit in positive words", () => {
    const e = ok(buildPrompt(pic({ kind: "edit",
      change: "the cup becomes blue" })));
    expect(e.prompt).toContain("Change only: the cup becomes blue. Keep "
      + "everything else unchanged.");
  });
  it("refuses words in the picture, with the reason", () => {
    const r = buildPrompt(pic({ words: "Fresh daily" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.refusals[0]!.code).toBe("words-in-picture");
  });
  it("warns on a product with no reference", () => {
    const r = ok(buildPrompt(pic({ refs: [] })));
    expect(codes(r, "warnings")).toContain("no-reference");
  });
  it("refuses a film reference in a picture", () => {
    const r = buildPrompt(pic({ refs: [{ tag: "@Video 1",
      kind: "video", role: "motion", use: "pace" }] }));
    expect(r.ok).toBe(false);
  });
  it("builds a cartoon character, in positive words", () => {
    const r = ok(buildPrompt(pic({ kind: "illustration", refs: [],
      use: "a cartoon illustration",
      subject: "a round coffee tin mascot with a friendly face" })));
    expect(r.prompt.startsWith("Create a cartoon illustration")).toBe(true);
    expect(r.prompt).not.toMatch(/\bno\b.*\bcars\b/);
  });
  it("sends a logo and a new person to Nano Banana 3 as well", () => {
    for (const k of ["logo", "person"] as const) {
      expect(buildPrompt(pic({ kind: k })).ok).toBe(true);
    }
  });
});

describe("film prompts keep one shot or many", () => {
  it("builds one shot with the camera in words", () => {
    const r = ok(buildPrompt(film({ family: "muse" })));
    expect(r.prompt).toContain("Camera: slow push-in.");
  });
});

describe("vocabulary and lint", () => {
  it("reads plain words as the canonical word", () => {
    expect(canon("move", "Dolly in")).toBe("push-in");
    expect(canon("size", " CLOSE UP ")).toBe("close-up");
    expect(canon("move", "teleport")).toBeUndefined();
  });
  it("matches whole words and skips what is said", () => {
    expect(lintPrompt("a gunmetal tin").warnings).toEqual([]);
    expect(lintPrompt('he says "show the subtitles"').refusals)
      .toEqual([]);
    expect(lintPrompt("add subtitles").refusals).toHaveLength(1);
  });
});

describe("the assembler", () => {
  it("drops the highest rank first and never a ranked-1 clause", () => {
    const a = assemble([clause("one two three", 1, "a"),
      clause("four five", 9, "b"), clause("six seven", 6, "c")], 5);
    expect(a.dropped).toEqual(["b"]);
    expect(a.text).toBe("one two three six seven");
    const b = assemble([clause("one two three", 1, "a")], 1);
    expect(b.text).toBe("one two three");
  });
});
