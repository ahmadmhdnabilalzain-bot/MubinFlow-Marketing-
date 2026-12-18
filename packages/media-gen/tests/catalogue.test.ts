// The catalogue holds the two video models of LEDGER 4pa and picks
// between them by what a shot needs.
import { describe, expect, it } from "vitest";
import { CATALOGUE, chooseForFilm, chooseForShot }
  from "../src/catalogue-index";
import { genModelIds } from "../src";

const price = (_m: string) => 100;
const base = { shot: "s1", needs: ["text-to-video"], seconds: 6,
  ratio: "9:16" };

describe("catalogue", () => {
  it("holds exactly the allowed video models", () => {
    expect(CATALOGUE.map((r) => r.id).sort())
      .toEqual(genModelIds("video").sort());
  });
  it("takes Muse, the cheaper, and records the reason", () => {
    const c: any = chooseForShot(base, price);
    expect(c.model).toBe("muse_video_2_0");
    expect(c.reason).toContain("Higgsfield connector");
    expect(c.swap).toBeUndefined();
  });
  it("takes Happy Wan for a frame, for 1080p and for over 30 s", () => {
    for (const o of [{ needs: ["first-last-frame"] }, { needs: ["1080p"] },
      { seconds: 40 }]) {
      const c: any = chooseForShot({ ...base, ...o }, price);
      expect(c.model, JSON.stringify(o)).toBe("happy_wan");
    }
  });
  it("swaps one shot when the planned model is paused", () => {
    const c: any = chooseForShot({ ...base, planned: "muse_video_2_0",
      unavailable: ["muse_video_2_0"] }, price);
    expect(c.model).toBe("happy_wan");
    expect(c.swap).toMatchObject({ from: "muse_video_2_0",
      to: "happy_wan" });
  });
  it("skips a model with no rate or over the ceiling", () => {
    const c: any = chooseForShot({ ...base, ceiling: 50 }, price);
    expect(c.ok).toBe(false);
    expect(c.message).toContain("over the 50 ceiling");
    const d: any = chooseForShot(base, (m) => m === "happy_wan" ? 100
      : null);
    expect(d.model).toBe("happy_wan");
  });
  it("refuses a model off the list named in a plan (4pa)", () => {
    for (const planned of ["alibaba/happy-wan-prime/text-to-video",
      "seedance_2_5", "kling3_0"]) {
      const c: any = chooseForShot({ ...base, planned }, price);
      expect(c.ok, planned).toBe(false);
      expect(c.message).toContain("not an allowed video model");
    }
  });
  it("gathers swaps across a film", () => {
    const f = chooseForFilm([base, { ...base, shot: "s2",
      planned: "muse_video_2_0", unavailable: ["muse_video_2_0"] }], price);
    expect(f.ok).toBe(true);
    expect(f.swaps).toHaveLength(1);
    expect(f.swaps[0]?.shot).toBe("s2");
  });
  it("reports a shot nothing fits", () => {
    expect(chooseForFilm([{ ...base, needs: ["time-travel"] }], price).ok)
      .toBe(false);
    expect(chooseForFilm([{ ...base, ratio: "2.39:1" }], price).ok)
      .toBe(false);
  });
});
