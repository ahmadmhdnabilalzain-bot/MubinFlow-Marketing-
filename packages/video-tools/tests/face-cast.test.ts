// 5as with two people: each face found is paired with its own cast sheet.
import { describe, expect, it } from "vitest";
import { join } from "node:path";
import { faceHoldCast, judgeCast } from "../src";
import { ff, tmp } from "./media";
import { facesReady, MODELS, otherFace, PORTRAIT } from "./faces";

const live = facesReady() ? it : it.skip;
const raw = (pairs: [number, number][][], referenceFaces = [1, 1]) => ({
  version: 1, referenceFaces, frames: pairs.map((p, time) => ({ time,
    pairs: p.map(([sheet, distance]) => ({ sheet, distance })) })) });
const names = ["a", "b"];

describe("cast hold", () => {
  it("passes when every face found matches, and fails a wrong one", () => {
    const good: [number, number][] = [[0, 0.1], [1, 0.2]];
    expect(judgeCast(raw([good, good, good]), names).verdict).toBe("pass");
    const bad: [number, number][] = [[0, 0.1], [1, 0.9]];
    const r = judgeCast(raw([bad, bad, bad]), names);
    expect(r.verdict).toBe("fail");
    expect(r.reason).toContain("match b");
  });
  it("does not judge a person never seen, and holds one seen too little",
    () => {
      const a: [number, number][] = [[0, 0.1]];
      expect(judgeCast(raw([a, a, a]), names).verdict).toBe("pass");
      const once = judgeCast(raw([[[0, 0.1], [1, 0.2]], a, a]), names);
      expect(once.verdict).toBe("held for machine check");
      expect(once.reason).toContain("b is seen in 1 of 3");
    });
  it("holds when a sheet does not show one face", () => {
    expect(judgeCast(raw([], [1, 2]), names).reason).toContain("b shows 2");
  });
  live("two real faces pass, a twin of one person fails", async () => {
    const d = tmp();
    const other = otherFace(join(d, "other.png"));
    const pair = (name: string, right: string) => {
      const out = join(d, name);
      ff(["-loop", "1", "-framerate", "24", "-i", PORTRAIT, "-loop", "1",
        "-framerate", "24", "-i", right, "-t", "2", "-filter_complex",
        "[0]scale=-2:640[a];[1]scale=-2:640[b];[a][b]hstack,format=yuv420p",
        out]);
      return out;
    };
    const o = { models: MODELS };
    const ok = await faceHoldCast([PORTRAIT, other], pair("ok.mp4", other), o);
    expect(ok.verdict).toBe("pass");
    const twin = await faceHoldCast([PORTRAIT, other],
      pair("twin.mp4", PORTRAIT), o);
    expect(twin.verdict).toBe("fail");
  });
});
