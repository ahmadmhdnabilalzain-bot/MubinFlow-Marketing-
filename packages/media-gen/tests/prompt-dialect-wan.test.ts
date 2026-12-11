// Wan and Happy Wan dialects: stand-in specs, no model call.
import { describe, expect, it } from "vitest";
import { buildPrompt } from "../src/prompt-build";
import type { FilmSpec } from "../src/prompt-types";
import { wan, wanFaults } from "../src/prompt-dialect-wan";
import { codes, film, shot } from "./prompt-kit";

const ok = (o: Partial<FilmSpec>) => {
  const r = buildPrompt(film({ family: "wan", ...o }));
  if (!r.ok) throw new Error(JSON.stringify(r.refusals));
  return r;
};
describe("wan dialect (verified)", () => {
  it("writes the maker's shot head: number and window", () => {
    expect(wan.head(1, 2, [0, 5])).toBe("Shot 1 [0-5 s] ");
    expect(wan.head(2, 2, [5, 7.5])).toBe("Shot 2 [5-7.5 s] ");
    expect(wan.extra?.(film({ shots: [shot(), shot()] }))).toContain(
      "Hard cut transition");
  });
  it("asks for a single shot in words and writes no shot head", () => {
    const r = ok({ shots: [shot({ half: false })] });
    expect(r.prompt).toContain("Generate a single shot.");
    expect(r.prompt).not.toContain("Shot 1 [");
  });
  it("is no longer marked unverified", () => {
    expect(codes(ok({}), "warnings")).not.toContain("family-unverified");
  });
  it("warns of shots outside 4 to 6 seconds", () => {
    const f = (a: number, b: number) => wanFaults(film({ seconds: a + b,
      shots: [shot({ seconds: a }), shot({ half: true, seconds: b })] }))
      .map((x) => x.code);
    expect(f(2, 8)).toContain("fault-shot-length");
    expect(f(5, 5)).not.toContain("fault-shot-length");
  });
  it("warns that exact spoken words do not lip-sync reliably", () => {
    const r = ok({ shots: [shot({ lines: [{ speaker: "the baker",
      text: "Fresh today" }] })] });
    expect(codes(r, "warnings")).toContain("fault-lipsync");
  });
  it("keeps the many-limbs warning and the request fields", () => {
    const r = ok({ shots: [shot({ subject: "an octopus",
      action: "crosses the sand" })] });
    expect(codes(r, "warnings")).toContain("fault-limbs");
    expect(r.fields.aspect_ratio).toBe("9:16");
    expect(r.fields.duration).toBe(5);
  });
});

describe("happy wan stays unverified until its own guide is read", () => {
  it("still warns, and still numbers shots in capitals", () => {
    const r = buildPrompt(film({ family: "happy-wan", seconds: 10,
      shots: [shot({ seconds: 5 }), shot({ half: true, seconds: 5 })] }));
    expect(r.ok && codes(r, "warnings")).toContain("family-unverified");
    expect(r.ok && r.prompt).toContain("SHOT 2. ");
  });
});
