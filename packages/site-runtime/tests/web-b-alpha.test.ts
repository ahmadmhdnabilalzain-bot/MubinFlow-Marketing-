import { describe, expect, it } from "vitest";
import {
  MOV_TYPE, pickAlpha, sourcesFromManifest, WEBM_TYPE, type AlphaSources,
  type Support,
} from "../src/web-b/alpha";
import type { Env } from "../src/capabilities";

const env: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1280, dpr: 1 };
// A browser that says yes to exactly these types.
const plays = (...types: string[]): Support => ({
  canPlayType: (t) => (types.includes(t) ? "probably" : "") });
const all: AlphaSources = { webm: "/a.webm", mov: "/a.mov",
  poster: "/p.webp", sequence: { count: 24, src: (i) => `/s${i}.webp` } };

describe("which form of a cut-out loop to show", () => {
  it("takes the VP9 alpha webm where the browser plays it", () => {
    const c = pickAlpha(plays(WEBM_TYPE), all, env);
    expect(c.rung).toBe("webm");
    expect(c.ladder).toEqual(["webm", "sequence", "still"]);
  });
  it("takes the HEVC alpha mov where quicktime plays", () => {
    const c = pickAlpha(plays(MOV_TYPE, WEBM_TYPE), all, env);
    expect(c.rung).toBe("mov");
    expect(c.ladder).toEqual(["mov", "sequence", "still"]);
  });
  it("sends a quicktime browser with no mov to the sequence, not the webm",
    () => {
      const c = pickAlpha(plays(MOV_TYPE, WEBM_TYPE),
        { ...all, mov: null }, env);
      expect(c.rung).toBe("sequence");
      expect(c.reason).toContain("drops VP9 alpha");
    });
  it("falls to the image sequence when no video type with alpha plays",
    () => {
      const c = pickAlpha(plays(), all, env);
      expect(c.rung).toBe("sequence");
      expect(c.ladder).toEqual(["sequence", "still"]);
    });
  it("ends on the still when there is nothing else", () => {
    const c = pickAlpha(plays(), { poster: "/p.webp" }, env);
    expect(c).toMatchObject({ rung: "still", ladder: ["still"] });
    expect(pickAlpha(plays(WEBM_TYPE),
      { poster: "/p.webp", sequence: { count: 1, src: () => "" } }, env)
      .rung).toBe("still");
  });
  it("shows one still for reduced motion and a data saver", () => {
    const rm = pickAlpha(plays(WEBM_TYPE), all, { ...env,
      reducedMotion: true });
    const sd = pickAlpha(plays(WEBM_TYPE), all, { ...env, saveData: true });
    expect(rm).toMatchObject({ rung: "still", reason: "reduced motion" });
    expect(sd).toMatchObject({ rung: "still", reason: "data saver" });
  });
  it("keeps video off a low-memory device", () => {
    const c = pickAlpha(plays(WEBM_TYPE), all, { ...env, lowMemory: true });
    expect(c.rung).toBe("sequence");
    expect(c.reason).toBe("low memory");
  });
  it("asks the browser, so a missing webm never wins", () => {
    const c = pickAlpha(plays(), { ...all, mov: null }, env);
    expect(c.ladder).not.toContain("webm");
  });
});

describe("the made loop's manifest", () => {
  it("maps names under a base and frame numbers from one", () => {
    const s = sourcesFromManifest({ webm: "r.webm", mov: null,
      poster: "r-seq/0001.webp",
      sequence: { pattern: "r-seq/%04d.webp", count: 8 } }, "/media/");
    expect(s.webm).toBe("/media/r.webm");
    expect(s.mov).toBeNull();
    expect(s.poster).toBe("/media/r-seq/0001.webp");
    expect(s.sequence?.src(0)).toBe("/media/r-seq/0001.webp");
    expect(s.sequence?.src(7)).toBe("/media/r-seq/0008.webp");
  });
});
