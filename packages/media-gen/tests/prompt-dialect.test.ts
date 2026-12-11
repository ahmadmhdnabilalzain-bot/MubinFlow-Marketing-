// The dialects: only what differs between families. Stand-in specs.
import { describe, expect, it } from "vitest";
import { buildPrompt } from "../src/prompt-build";
import { DIALECTS } from "../src/prompt-dialects";
import type { FilmFamily, FilmSpec, PictureSpec } from "../src/prompt-types";
import { codes, film, pic, shot } from "./prompt-kit";

const ok = (r: ReturnType<typeof buildPrompt>) => {
  if (!r.ok) throw new Error(JSON.stringify(r.refusals));
  return r;
};
const two = (family: FilmFamily, o: Partial<FilmSpec> = {}) => film({
  family, seconds: 10, shots: [
    shot({ seconds: 4 }),
    shot({ size: "close-up", move: "locked", half: true, seconds: 6,
      action: "breaks the crust with both thumbs" })], ...o });

describe("every family has a dialect", () => {
  it("names all ten", () => {
    expect(Object.keys(DIALECTS).sort()).toEqual(["cinema-studio",
      "gpt-image", "happy-wan", "kling", "minimax", "nano-banana",
      "seedance", "seedream", "veo", "wan"]);
  });
  it("refuses a family it has no dialect for", () => {
    const r = buildPrompt({ ...film(), family: "toString" as never });
    expect(r.ok).toBe(false);
  });
});

describe("film dialects", () => {
  it("happy wan numbers shots in capitals and states hard cuts", () => {
    const r = ok(buildPrompt(two("happy-wan")));
    expect(r.prompt).toContain("SHOT 1. Medium shot.");
    expect(r.prompt).toContain("SHOT 2. Close-up shot.");
    expect(r.prompt).toContain("Hard cuts, no transitions");
    expect(r.fields.aspect_ratio).toBe("9:16");
  });
  it("happy wan takes 45 seconds and refuses 46", () => {
    expect(buildPrompt(film({ family: "happy-wan", seconds: 45,
      shots: [shot({ half: false })] })).ok).toBe(true);
    expect(buildPrompt(film({ family: "happy-wan",
      seconds: 46 })).ok).toBe(false);
  });
  it("cinema studio writes windows and keeps the light in a field", () => {
    const r = ok(buildPrompt(two("cinema-studio")));
    expect(r.prompt).toContain("Shot 1 (0 to 4 s): Medium shot.");
    expect(r.prompt).toContain("Shot 2 (4 to 10 s): Close-up shot.");
    expect(r.prompt).not.toContain("Light:");
    expect(r.fields.light).toBe("window light");
    expect(codes(r, "warnings")).toContain("controls-unset");
  });
  it("cinema studio names the opening frame and its mode", () => {
    const r = ok(buildPrompt(film({ family: "cinema-studio",
      mode: "references", seconds: 8, refs: [
        { tag: "@Image 1", kind: "image", role: "first-frame",
          use: "" }] })));
    expect(r.prompt).toContain("Opening frame: as in @Image 1.");
    expect(r.fields.mode).toBe("omni_reference");
  });
  it("minimax locks the palette and writes windows and cuts", () => {
    const r = ok(buildPrompt(two("minimax", { style:
      "cream paper, charcoal line, nothing is rendered in 3D" })));
    expect(r.prompt).toContain("SHOT 1, 0 to 4 s: Medium shot.");
    expect(r.prompt).toContain("Palette lock: cream paper");
    expect(r.prompt).toContain("Hard cuts.");
    expect(codes(r, "warnings")).not.toContain("fault-material");
  });
  it("minimax warns of a flat look with no material rule", () => {
    const r = ok(buildPrompt(two("minimax", { style: "paper cut-out" })));
    expect(codes(r, "warnings")).toContain("fault-material");
  });
  it("minimax takes 15 seconds and no more, and no film reference", () => {
    expect(buildPrompt(film({ family: "minimax", seconds: 16 })).ok)
      .toBe(false);
  });
  it("splits time evenly and says so when shots carry no seconds", () => {
    const r = ok(buildPrompt(film({ family: "cinema-studio",
      seconds: 10, shots: [shot(), shot({ half: true })] })));
    expect(r.prompt).toContain("Shot 2 (5 to 10 s)");
    expect(codes(r, "warnings")).toContain("windows-even");
  });
  it("seedance writes no windows and no windows warning", () => {
    const r = ok(buildPrompt(film({ seconds: 10,
      shots: [shot(), shot({ half: true })] })));
    expect(codes(r, "warnings")).not.toContain("windows-even");
    expect(r.prompt).not.toMatch(/\d to \d s/);
  });
  it("kling warns when a person is still while the camera moves", () => {
    const r = ok(buildPrompt(film({ family: "kling" })));
    expect(codes(r, "warnings")).toContain("fault-warp");
  });
  it("wan and happy wan warn of particles and many limbs", () => {
    const a = ok(buildPrompt(film({ family: "wan", shots: [shot({
      subject: "an octopus", action: "crosses the sand" })] })));
    expect(codes(a, "warnings")).toContain("fault-limbs");
    const h = ok(buildPrompt(film({ family: "happy-wan", shots: [shot({
      action: "pours water over the stone" })] })));
    expect(codes(h, "warnings")).toContain("fault-particles");
  });
  it("marks every family but seedance as unverified", () => {
    for (const f of ["kling", "veo", "wan", "happy-wan",
      "cinema-studio", "minimax"] as FilmFamily[]) {
      const r = ok(buildPrompt(film({ family: f, seconds: 8 })));
      expect(codes(r, "warnings")).toContain("family-unverified");
    }
    expect(codes(ok(buildPrompt(film())), "warnings"))
      .not.toContain("family-unverified");
  });
});

describe("picture dialects arrange the same parts", () => {
  const build = (o: Partial<PictureSpec>) => ok(buildPrompt(pic(o)));
  it("holds the clean zone and the kept parts in each family", () => {
    const g = build({}).prompt;
    const n = build({ family: "nano-banana", kind: "illustration" })
      .prompt;
    const s = build({ family: "seedream", kind: "edit",
      change: "the lid is gold" }).prompt;
    expect(g).toContain("The top third is plain warm cream");
    expect(n).toContain("The top third is plain warm cream");
    expect(s).toContain("Keep: the tin's shape");
  });
  it("sets a transparent background as a field on nano banana", () => {
    const r = build({ family: "nano-banana", kind: "illustration",
      background: "transparent" });
    expect(r.fields.background).toBe("transparent");
  });
});
