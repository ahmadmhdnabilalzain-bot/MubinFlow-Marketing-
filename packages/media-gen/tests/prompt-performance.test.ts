// The performance and action checks: a prompt missing the cues is
// flagged, one that carries them is not. Stand-in specs, no model call.
import { describe, expect, it } from "vitest";
import { buildPrompt } from "../src/prompt-build";
import { performanceFaults } from "../src/prompt-performance";
import { codes, film, shot } from "./prompt-kit";

const face = (action: string) => film({ shots: [shot({
  size: "close-up", move: "locked-off", speed: undefined,
  subject: "a woman in her forties", action,
  place: "a bright kitchen" })] });

describe("performance cues", () => {
  it("flags a feeling named without visible cues", () => {
    const f = performanceFaults(face("is happy and proud of the tin"));
    expect(f.map((x) => x.code)).toEqual(["fault-performance-cues"]);
  });
  it("accepts a feeling written as eyes, mouth and breath", () => {
    const a = "her eyes crinkle, a small smile starts at one lip corner, "
      + "she breathes out slowly";
    expect(performanceFaults(face(a))).toEqual([]);
  });
  it("one cue alone is still flagged", () => {
    const f = performanceFaults(face("she is moved and smiles"));
    expect(f).toHaveLength(1);
  });
  it("reaches the built prompt's warnings in both film models", () => {
    for (const family of ["muse", "happy-wan"] as const) {
      const r = buildPrompt({ ...face("is happy and proud of the tin"),
        family });
      if (!r.ok) throw new Error(JSON.stringify(r.refusals));
      expect(codes(r, "warnings")).toContain("fault-performance-cues");
    }
  });
});

describe("action beats", () => {
  const act = (action: string) => film({ shots: [shot({
    size: "wide", move: "locked-off", speed: undefined,
    subject: "a young man in a tracksuit", action })] });
  it("flags a jump with no beats", () => {
    const f = performanceFaults(act("jumps over the cone"));
    expect(f.map((x) => x.code)).toEqual(["fault-action-beats"]);
  });
  it("accepts a jump with anticipation, landing and recovery", () => {
    const a = "crouches and swings his arms back, springs over the cone, "
      + "lands on both feet and steadies";
    expect(performanceFaults(act(a))).toEqual([]);
  });
  it("leaves a calm non-performance shot alone", () => {
    expect(performanceFaults(film())).toEqual([]);
  });
});
