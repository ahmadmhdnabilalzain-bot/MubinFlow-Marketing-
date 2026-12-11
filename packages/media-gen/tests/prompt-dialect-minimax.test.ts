// MiniMax dialect as read from its maker. Stand-ins.
import { describe, expect, it } from "vitest";
import { buildPrompt } from "../src/prompt-build";
import { codes, film, shot } from "./prompt-kit";

const ok = (r: ReturnType<typeof buildPrompt>) => {
  if (!r.ok) throw new Error(JSON.stringify(r.refusals));
  return r;
};

describe("minimax, from the maker's notes", () => {
  const m = (o = {}) => ok(buildPrompt(film({ family: "minimax",
    seconds: 6, ...o })));
  it("is marked verified", () => {
    expect(codes(m(), "warnings")).not.toContain("family-unverified");
  });
  it("puts subject and action before the look and pins the light", () => {
    const r = m({ style: "crisp phone photography" });
    const p = r.prompt;
    expect(p.indexOf("A baker")).toBeLessThan(p.indexOf("Style:"));
    expect(p).toContain("Style: crisp phone photography.");
    expect(p).toContain("The lighting stays constant.");
  });
  it("writes no windows, no palette label and no hard cuts", () => {
    const r = m();
    expect(r.prompt).not.toMatch(/\d to \d s|Palette lock|Hard cuts/);
  });
  it("asks for a clean frame in positive words", () => {
    expect(m().prompt.endsWith("The frame stays free of subtitles and "
      + "on-screen text.")).toBe(true);
  });
  it("takes 4 to 15 seconds as a field and refuses 16", () => {
    expect(m({ seconds: 15 }).fields.duration).toBe(15);
    expect(buildPrompt(film({ family: "minimax", seconds: 16 })).ok)
      .toBe(false);
  });
  it("refuses several shots: none is documented for H3", () => {
    const r = buildPrompt(film({ family: "minimax", seconds: 8,
      shots: [shot(), shot({ half: true })] }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.refusals.map((x) => x.code))
      .toContain("one-shot");
  });
  it("warns of speech in a short clip", () => {
    const d = m({ shots: [shot({ lines: [{ speaker: "Baker",
      text: "Fresh." }] })] });
    expect(codes(d, "warnings")).toContain("fault-dialogue");
  });
  it("keeps the flat-look warning and clears it with a rule", () => {
    expect(codes(m({ style: "paper cut-out" }), "warnings"))
      .toContain("fault-material");
    expect(codes(m({ style: "paper cut-out, nothing is rendered in 3D" }),
      "warnings")).not.toContain("fault-material");
  });
  it("writes sound as one short line", () => {
    expect(m().prompt).toContain("Sound: oven fan hum.");
  });
  it("refuses a first frame mixed with subject references", () => {
    const refs = [
      { tag: "@Image 1", kind: "image" as const,
        role: "first-frame" as const, use: "" },
      { tag: "@Image 2", kind: "image" as const,
        role: "appearance" as const, use: "the tin" }];
    const r = buildPrompt(film({ family: "minimax", seconds: 8,
      mode: "references", refs }));
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.refusals.map((x) => x.code)).toContain("refs-mix");
      expect(r.refusals.find((x) => x.code === "refs-mix")?.message)
        .toMatch(/cannot mix/);
    }
  });
  it("takes subject references alone, and frames alone", () => {
    const ref = { tag: "@Image 1", kind: "image" as const,
      role: "appearance" as const, use: "the tin" };
    expect(buildPrompt(film({ family: "minimax", seconds: 8,
      mode: "references", refs: [ref] })).ok).toBe(true);
    expect(buildPrompt(film({ family: "minimax", seconds: 8,
      mode: "frames", refs: [{ ...ref, role: "first-frame" as const,
        use: "" }] })).ok).toBe(true);
  });
});
