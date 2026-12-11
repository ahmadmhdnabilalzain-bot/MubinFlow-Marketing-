import { describe, expect, it } from "vitest";
import { CATALOGUE, CATALOGUE_EXCLUDED, chooseForFilm, chooseForShot }
  from "../src/catalogue-index";

const price = (m: string) => (m === "wan_3_0" ? null : 100);
const base = { shot: "s1", needs: ["image-to-video"], seconds: 6,
  ratio: "9:16" };

describe("catalogue", () => {
  it("lists no excluded model", () => {
    for (const r of CATALOGUE)
      expect(CATALOGUE_EXCLUDED[r.id]).toBeUndefined();
  });
  it("takes the leader and records the reason", () => {
    const c: any = chooseForShot(base, price);
    expect(c.ok).toBe(true);
    expect(c.model).toBe("seedance_2_5");
    expect(c.reason).toContain("cookbook part 2");
    expect(c.swap).toBeUndefined();
  });
  it("swaps one shot when the planned model is refused", () => {
    const c: any = chooseForShot({ ...base, planned: "seedance_2_5",
      unavailable: ["seedance_2_5"] }, price);
    expect(c.model).toBe("seedance_2_0");
    expect(c.swap).toMatchObject({ from: "seedance_2_5",
      to: "seedance_2_0" });
  });
  it("respects closed length lists and ratios", () => {
    const c: any = chooseForShot({ ...base, needs: ["text-to-video"],
      seconds: 7, unavailable: ["seedance_2_5", "seedance_2_0"] }, price);
    expect(c.model).toBe("kling3_0");
  });
  it("skips a model with no rate or over the ceiling", () => {
    const c: any = chooseForShot({ ...base, ceiling: 50 }, price);
    expect(c.ok).toBe(false);
    expect(c.message).toContain("over the 50 ceiling");
    expect(c.message).toContain("wan_3_0 has no rate");
  });
  it("refuses a cheap model named in the plan", () => {
    const c: any = chooseForShot({ ...base, planned: "kling3_0_turbo" },
      price);
    expect(c.ok).toBe(false);
    expect(c.message).toContain("4db");
  });
  it("routes motion transfer to its own model", () => {
    const c: any = chooseForShot({ ...base, needs: ["motion-transfer"],
      seconds: 10 }, price);
    expect(c.model).toBe("kling3_0_motion_control");
  });
  it("gathers swaps across a film", () => {
    const f = chooseForFilm([base, { ...base, shot: "s2",
      planned: "veo3_1", unavailable: ["veo3_1"] }], price);
    expect(f.ok).toBe(true);
    expect(f.swaps).toHaveLength(1);
    expect(f.swaps[0]?.shot).toBe("s2");
  });
  it("reports a shot nothing fits", () => {
    const f = chooseForFilm([{ ...base, needs: ["time-travel"] }], price);
    expect(f.ok).toBe(false);
  });
});

describe("candidates from round 8", () => {
  it("marks each new row and ranks it after every proven row", () => {
    const cand = CATALOGUE.filter((r) => r.status);
    expect(cand.map((r) => r.id)).toEqual(["happy_wan", "happy_wan_prime",
      "wan_3_0_prime", "kling4_0", "magi_2", "minimax_h3"]);
    const proven = CATALOGUE.filter((r) => !r.status);
    for (const c of cand)
      for (const p of proven) expect(c.rank).toBeGreaterThan(p.rank);
  });
  it("takes Happy Wan for a 40 s sequence and never leads a short one",
    () => {
      const long: any = chooseForShot({ shot: "s", needs: ["text-to-video"],
        seconds: 40, ratio: "16:9" }, () => 100);
      expect(long.model).toBe("happy_wan");
      const short: any = chooseForShot({ shot: "s",
        needs: ["text-to-video"], seconds: 8, ratio: "16:9" }, () => 100);
      expect(short.model).toBe("seedance_2_5");
    });
});
