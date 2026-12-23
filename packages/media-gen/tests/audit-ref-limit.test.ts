// A shot carries as many reference pictures as its film model says it
// takes: 20 for Muse Video 2.0, 50 for Happy Wan (their own schemas).
import { describe, expect, it } from "vitest";
import { emptyContinuity } from "../src/continuity";
import { planFilm } from "../src/film-plan";
import { chooseVideo } from "../src/video-routing";

function sheet(n: number) {
  const c = emptyContinuity();
  c.characters.push({ id: "noor", name: "Noor",
    references: Array.from({ length: n }, (_, i) => `n${i}.png`) });
  return c;
}
const shot = { id: "a", prompt: "she walks", seconds: 6,
  characters: ["noor"] };
const roles = (n: number) => Array.from({ length: n }, () => "subject");

describe("reference pictures of one shot", () => {
  it("takes 14 and 50, which a model takes", () => {
    for (const n of [14, 50]) expect(planFilm(sheet(n), [shot]).ok).toBe(true);
  });
  it("refuses 51, which none takes, and says the number", () => {
    expect(planFilm(sheet(51), [shot])).toMatchObject({ ok: false,
      message: expect.stringContaining("50") });
  });
  it("goes to Happy Wan past what Muse takes", () => {
    expect(chooseVideo({ roles: roles(20) })).toMatchObject(
      { model: "muse_video_2_0" });
    expect(chooseVideo({ roles: roles(21) })).toMatchObject(
      { model: "happy_wan" });
  });
});
