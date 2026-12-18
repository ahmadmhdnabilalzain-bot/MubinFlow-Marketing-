// Limits taken from the makers' own pages (read 2026-12-11).
import { describe, expect, it } from "vitest";
import { buildPrompt } from "../src/prompt-build";
import { MODES, MULTI_SHOT } from "../src/prompt-film-check";
import { LIMITS, secondsOk, secondsText } from "../src/prompt-limits";
import { film, shot } from "./prompt-kit";

describe("the limits of the two video models", () => {
  it("gives muse 4 to 30 s and happy wan 2 to 45 s", () => {
    expect(secondsOk("muse", 30)).toBe(true);
    expect(secondsOk("muse", 31)).toBe(false);
    expect(secondsOk("muse", 3)).toBe(false);
    expect(secondsOk("happy-wan", 45)).toBe(true);
    expect(secondsOk("happy-wan", 1)).toBe(false);
    expect(secondsText("muse")).toBe("4 to 30");
    expect(secondsText("happy-wan")).toBe("2 to 45");
  });
  it("takes 20 pictures on muse and refuses a twenty-first", () => {
    expect(LIMITS.muse.refs).toEqual({ image: 20, video: 5, audio: 5,
      all: 30 });
    const refs = Array.from({ length: 21 }, (_, i) => ({
      tag: `@Image ${i + 1}`, kind: "image" as const,
      role: "appearance" as const, use: "the tin" }));
    const r = buildPrompt(film({ family: "muse", seconds: 8,
      mode: "references", refs }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.refusals.map((x) => x.code))
      .toContain("refs-over");
    expect(MODES.muse).toContain("references");
  });
  it("refuses a frame mixed with references on happy wan", () => {
    const r = buildPrompt(film({ family: "happy-wan", seconds: 8,
      mode: "references", refs: [
        { tag: "@Image 1", kind: "image", role: "first-frame", use: "" },
        { tag: "@Image 2", kind: "image", role: "appearance",
          use: "the tin" }] }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.refusals.map((x) => x.code)).toContain("refs-mix");
  });
  it("lists both as multi-shot", () => {
    expect(MULTI_SHOT.has("muse")).toBe(true);
    expect(MULTI_SHOT.has("happy-wan")).toBe(true);
    expect(buildPrompt(film({ family: "muse", seconds: 10,
      shots: [shot(), shot({ half: true })] })).ok).toBe(true);
  });
});

describe("film spec version", () => {
  it("refuses a version this build does not know", () => {
    const r = buildPrompt({ ...film(), version: 2 as never });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.refusals[0]?.code).toBe("unknown-version");
      expect(r.refusals[0]?.message).toContain("version 2");
    }
  });
  it("takes version 1", () => {
    expect(buildPrompt(film({ version: 1 })).ok).toBe(true);
  });
});
