// The dialects: only what differs between families. Stand-in specs.
// Only the models of org/gen-models.json have one (LEDGER 4pa, 4pc).
import { describe, expect, it } from "vitest";
import { buildPrompt } from "../src/prompt-build";
import { DIALECTS } from "../src/prompt-dialects";
import { NO_WORDS, REALISM } from "../src/prompt-dialect-sheet-b";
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
  it("names the three models and no other", () => {
    expect(Object.keys(DIALECTS).sort()).toEqual(["happy-wan", "muse",
      "nano-banana"]);
  });
  it("refuses a family it has no dialect for", () => {
    for (const f of ["toString", "seedance", "kling", "veo", "wan"]) {
      expect(buildPrompt({ ...film(), family: f as never }).ok).toBe(false);
    }
  });
});

describe("film dialects write sheet B", () => {
  it("muse writes time windows, the guardrails and no on-screen words",
    () => {
      const r = ok(buildPrompt(two("muse")));
      expect(r.prompt).toContain("Shot 1 [0-4 s] Medium shot.");
      expect(r.prompt).toContain("Shot 2 [4-10 s] Close-up shot.");
      // Meta's guide: say what is in the picture, never a ban list
      expect(r.prompt).toContain("Skin looks as the age");
      expect(r.prompt).not.toContain(REALISM);
      expect(r.prompt).not.toContain(NO_WORDS);
      expect(r.fields).toMatchObject({ mode: "generate", duration: 10,
        aspect_ratio: "9:16" });
    });
  it("happy wan numbers shots in capitals and states hard cuts", () => {
    const r = ok(buildPrompt(two("happy-wan")));
    expect(r.prompt).toContain("SHOT 1 [0-4 s] Medium shot.");
    expect(r.prompt).toContain("SHOT 2 [4-10 s] Close-up shot.");
    expect(r.prompt).toContain("Hard cuts between shots.");
    expect(r.fields).toEqual({ aspect_ratio: "9:16", duration: 10,
      generate_audio: true });
  });
  it("takes 30 seconds on muse and 45 on happy wan, no more", () => {
    const one = [shot({ half: false })];
    expect(buildPrompt(film({ family: "muse", seconds: 30,
      shots: one })).ok).toBe(true);
    expect(buildPrompt(film({ family: "muse", seconds: 31 })).ok)
      .toBe(false);
    expect(buildPrompt(film({ family: "muse", seconds: 3 })).ok)
      .toBe(false);
    expect(buildPrompt(film({ family: "happy-wan", seconds: 45,
      shots: one })).ok).toBe(true);
    expect(buildPrompt(film({ family: "happy-wan", seconds: 46 })).ok)
      .toBe(false);
  });
  it("warns of dialogue faster than about 2.5 words a second", () => {
    const r = ok(buildPrompt(film({ family: "muse", seconds: 4,
      shots: [shot({ seconds: 4, lines: [{ speaker: "Baker",
        text: "one two three four five six seven eight nine ten eleven"
      }] })] })));
    expect(codes(r, "warnings")).toContain("fault-speech-rate");
  });
  it("warns of particles and many limbs", () => {
    const a = ok(buildPrompt(film({ family: "muse", shots: [shot({
      subject: "an octopus", action: "crosses the sand" })] })));
    expect(codes(a, "warnings")).toContain("fault-limbs");
    const h = ok(buildPrompt(film({ family: "happy-wan", shots: [shot({
      action: "pours water over the stone" })] })));
    expect(codes(h, "warnings")).toContain("fault-particles");
  });
  it("marks only the unread maker as unverified", () => {
    for (const f of ["happy-wan", "muse"] as FilmFamily[]) {
      const r = ok(buildPrompt(film({ family: f, seconds: 8 })));
      // Meta's guide was read on 2026-12-22 (video-muse.md)
      expect(codes(r, "warnings").includes("family-unverified"))
        .toBe(f === "happy-wan");
    }
  });
});

describe("the one picture dialect", () => {
  const build = (o: Partial<PictureSpec>) => ok(buildPrompt(pic(o)));
  it("holds the clean zone and the kept parts", () => {
    const g = build({}).prompt;
    expect(g).toContain("The top third is plain warm cream");
    expect(g).toContain("tin");
  });
  it("sets a transparent background as a field", () => {
    const r = build({ kind: "illustration", background: "transparent" });
    expect(r.fields.background).toBe("transparent");
  });
  it("takes every picture kind, all on Nano Banana 3", () => {
    for (const kind of DIALECTS["nano-banana"].kind === "picture"
      ? DIALECTS["nano-banana"].kinds : []) {
      expect(build({ kind, ...(kind === "edit"
        ? { change: "the lid is gold" } : {}) }).ok).toBe(true);
    }
  });
});
