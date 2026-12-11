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

describe("GPT Image prompts", () => {
  it("writes labelled sections, the clean zone and the exclusions", () => {
    const r = ok(buildPrompt(pic()));
    expect(r.prompt).toContain("Use: a product photograph");
    expect(r.prompt).toContain("Scene: a pale stone counter");
    expect(r.prompt).toContain("Subject: the tin in @Image 1");
    expect(r.prompt).toContain("The top third is plain warm cream and "
      + "empty. No extra text, no logos, no watermark.");
    expect(r.prompt.split("\n").length).toBeGreaterThan(5);
  });
  it("sets quality and complexity as fields", () => {
    expect(ok(buildPrompt(pic())).fields).toMatchObject({
      quality: "high", background: "auto", aspect_ratio: "9:16" });
    const e = ok(buildPrompt(pic({ kind: "edit",
      change: "the cup becomes blue" })));
    expect(e.fields.complexity).toBeUndefined();
    expect(e.prompt).toContain("Change only: the cup becomes blue.");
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
});

describe("routing refusals follow the host's purpose lines", () => {
  it("keeps photos and products off Nano Banana", () => {
    const r = buildPrompt(pic({ family: "nano-banana" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.refusals[0]!.message).toContain("gpt-image");
  });
  it("sends a logo and a new person elsewhere", () => {
    for (const k of ["logo", "person"] as const) {
      const r = buildPrompt(pic({ kind: k }));
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.refusals[0]!.code).toBe("route");
    }
  });
  it("builds a cartoon character on Nano Banana, in positive words", () => {
    const r = ok(buildPrompt(pic({ family: "nano-banana",
      kind: "illustration", refs: [],
      use: "a cartoon illustration",
      subject: "a round coffee tin mascot with a friendly face" })));
    expect(r.prompt.startsWith("Create a cartoon illustration")).toBe(true);
    expect(r.prompt).not.toMatch(/\bno\b.*\bcars\b/);
  });
  it("builds a character sheet and a strict edit on Seedream", () => {
    const s = ok(buildPrompt(pic({ family: "seedream",
      kind: "character-sheet", refs: [], subject: "the mascot",
      scene: "plain grey ground" })));
    expect(s.prompt).toContain("front, side and back views");
    const e = ok(buildPrompt(pic({ family: "seedream", kind: "edit",
      change: "the lid is gold" })));
    expect(e.prompt).toContain("Keep everything else unchanged.");
  });
});

describe("kling, veo and wan", () => {
  it("builds one shot from the maker-checked wording", () => {
    const r = ok(buildPrompt(film({ family: "kling" })));
    expect(codes(r, "warnings")).not.toContain("family-unverified");
    expect(r.prompt).toContain("Camera: slow push-in.");
  });
  it("refuses several shots in one clip", () => {
    const f = film({ family: "veo", seconds: 8 });
    const r = buildPrompt({ ...f, shots: [f.shots[0]!, f.shots[0]!] });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.refusals.map((x) => x.code)).toContain("one-shot");
  });
  it("holds veo to its lengths, ratios and modes", () => {
    expect(buildPrompt(film({ family: "veo", seconds: 5 })).ok)
      .toBe(false);
    expect(buildPrompt(film({ family: "veo", seconds: 6,
      aspect: "1:1" })).ok).toBe(false);
    expect(buildPrompt(film({ family: "veo", seconds: 6,
      mode: "frames" })).ok).toBe(false);
    expect(buildPrompt(film({ family: "veo", seconds: 8 })).ok)
      .toBe(true);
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
