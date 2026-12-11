// Limits taken from the makers' own pages (read 2026-12-11).
import { describe, expect, it } from "vitest";
import { buildPrompt } from "../src/prompt-build";
import { MODES, MULTI_SHOT } from "../src/prompt-film-check";
import { LIMITS, secondsOk, secondsText } from "../src/prompt-limits";
import { film, shot } from "./prompt-kit";

describe("minimax limits", () => {
  it("caps the prompt at 7,000 and takes 9, 3 and 3 references", () => {
    const l = LIMITS.minimax;
    expect(l.hardChars).toBe(7000);
    expect(l.basis).toBe("maker");
    expect(l.refs).toEqual({ image: 9, video: 3, audio: 3, all: 12 });
    expect(l.refRoles).toEqual(["reference", "first-frame",
      "last-frame"]);
  });
  it("takes reference mode and refuses a tenth image", () => {
    expect(MODES.minimax).toContain("references");
    const refs = Array.from({ length: 10 }, (_, i) => ({
      tag: `@Image ${i + 1}`, kind: "image" as const,
      role: "appearance" as const, use: "the tin" }));
    const r = buildPrompt(film({ family: "minimax", seconds: 8,
      mode: "references", refs }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.refusals.map((x) => x.code))
      .toContain("refs-over");
  });
});

describe("multi-shot and wan lengths", () => {
  it("lists kling and wan, not minimax", () => {
    expect(MULTI_SHOT.has("kling")).toBe(true);
    expect(MULTI_SHOT.has("wan")).toBe(true);
    expect(MULTI_SHOT.has("minimax")).toBe(false);
  });
  it("builds a two-shot wan clip", () => {
    const r = buildPrompt(film({ family: "wan", seconds: 10,
      shots: [shot(), shot({ half: true })] }));
    expect(r.ok).toBe(true);
  });
  it("gives wan 2 to 30 s, or 2 to 15 s for Wan 2.7", () => {
    expect(secondsOk("wan", 30)).toBe(true);
    expect(secondsOk("wan", 30, "3.0")).toBe(true);
    expect(secondsOk("wan", 16, "2.7")).toBe(false);
    expect(secondsOk("wan", 15, "2.7")).toBe(true);
    expect(secondsOk("wan", 1, "3.0")).toBe(false);
    expect(secondsText("wan", "2.7")).toBe("2 to 15");
    expect(secondsText("wan")).toBe("2 to 30");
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
