// The grammar is shared: one model-free shot spec, built for several
// families, must hold the same subject, cause, move and end state in
// each. Stand-in specs only (a made-up bakery); nothing is sent.
import { describe, expect, it } from "vitest";
import { buildPrompt } from "../src/prompt-build";
import type { FilmFamily, FilmSpec } from "../src/prompt-types";
import { film, shot } from "./prompt-kit";

const spec = shot({
  seconds: 5,
  subject: "a baker in a white apron", cause: "the oven timer has rung",
  move: "push in", speed: "slowly", from: "the whole kitchen",
  to: "her hands on the loaf", lens: "35 mm",
  endState: "the loaf cooling on the rack, steam rising",
  holds: ["the apron stays white"], constraints: ["no brand marks"],
});

const make = (family: FilmFamily, o: Partial<FilmSpec> = {}) => {
  const r = buildPrompt(film({ family, seconds: 8,
    shots: [spec], ...o }));
  if (!r.ok) throw new Error(JSON.stringify(r.refusals));
  return r;
};

const FAMILIES: FilmFamily[] = ["seedance", "kling", "veo", "wan",
  "happy-wan", "cinema-studio", "minimax"];

describe("one spec, every family", () => {
  for (const f of FAMILIES) {
    it(`${f} holds the subject, cause, move and end state`, () => {
      const p = make(f, f === "veo" ? { aspect: "9:16" } : {}).prompt;
      expect(p).toContain("A baker in a white apron lifts a loaf");
      expect(p).toContain(", because the oven timer has rung.");
      expect(p).toContain("slow push-in from the whole kitchen to her "
        + "hands on the loaf");
      expect(p).toContain("Ends on: the loaf cooling on the rack, "
        + "steam rising.");
      expect(p).toContain("35 mm lens");
      expect(p).toContain("Holds true: the apron stays white.");
      expect(p).toContain("Constraints: no brand marks.");
    });
  }
  it("never writes length, ratio or audio switches as words", () => {
    for (const f of FAMILIES) {
      expect(make(f).prompt).not.toMatch(/9:16|\b8 seconds\b/);
    }
  });
  it("keeps the same facts when the family changes the wording", () => {
    const both = [spec, shot({ size: "close-up", move: "locked",
      half: true, seconds: 3 })];
    const a = make("seedance", { shots: both }).prompt;
    const b = make("minimax", { shots: both }).prompt;
    expect(a).not.toEqual(b);
    for (const fact of ["baker", "timer has rung", "push-in",
      "steam rising"]) {
      expect(a).toContain(fact);
      expect(b).toContain(fact);
    }
  });
});

describe("the grammar's order", () => {
  it("writes framing, camera, action, setting, light, end state", () => {
    const p = make("seedance").prompt;
    const at = (s: string) => p.indexOf(s);
    expect(at("Medium shot")).toBeLessThan(at("Camera:"));
    expect(at("Camera:")).toBeLessThan(at("A baker"));
    expect(at("A baker")).toBeLessThan(at("Setting:"));
    expect(at("Setting:")).toBeLessThan(at("Light:"));
    expect(at("Light:")).toBeLessThan(at("Ends on:"));
  });
  it("writes a hold line for each shot of a multi-shot clip", () => {
    const r = make("seedance", { seconds: 10, shots: [spec,
      shot({ size: "close-up", move: "locked", half: true })] });
    expect(r.prompt.match(/Hold: /g)).toHaveLength(2);
    expect(r.prompt).toContain("Hold: window light; a baker in a white "
      + "apron, unchanged; the apron stays white.");
  });
});
