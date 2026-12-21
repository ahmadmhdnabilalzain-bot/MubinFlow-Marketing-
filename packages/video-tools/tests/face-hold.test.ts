// End to end: runs the real face job on clips made from stills. Needs
// the packages in py/requirements.txt plus scikit-image, and the two
// models (`python py/face_hold.py fetch-models`).
import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import {
  FACE_DISTANCE_MAX, faceHold, VideoToolsError,
} from "../src";
import { clip, tmp } from "./media";
import {
  facesReady, MODELS, otherFace, PORTRAIT, stillClip,
} from "./faces";

const live = facesReady() ? it : it.skip;
const opts = { models: MODELS };

describe("face hold", () => {
  live("the same face in two lights passes", async () => {
    const d = tmp();
    const dim = stillClip(join(d, "dim.mp4"), PORTRAIT,
      "eq=brightness=-0.15:contrast=0.9");
    const warm = stillClip(join(d, "warm.mp4"), PORTRAIT,
      "colorbalance=rs=0.3:bs=-0.3:rm=0.2:bm=-0.2");
    const r = await faceHold(PORTRAIT, [dim, warm], opts);
    expect(r.verdict).toBe("pass");
    expect(r.shots).toHaveLength(2);
    for (const s of r.shots) {
      expect(s.withFace).toBe(s.sampled);
      expect(s.median!).toBeLessThan(FACE_DISTANCE_MAX / 2);
    }
  });

  live("two different faces fail, naming the shot", async () => {
    const d = tmp();
    const same = stillClip(join(d, "same.mp4"), PORTRAIT, "null");
    const other = stillClip(join(d, "other.mp4"),
      otherFace(join(d, "other.png")), "null");
    const r = await faceHold(PORTRAIT, [same, other], opts);
    expect(r.verdict).toBe("fail");
    expect(r.shots.map((s) => s.verdict)).toEqual(["pass", "fail"]);
    expect(r.shots[1]!.median!).toBeGreaterThan(FACE_DISTANCE_MAX);
    expect(r.shots[1]!.reason).toContain("over");
  });

  live("no face is held for machine check", async () => {
    const d = tmp();
    const none = clip(join(d, "none.mp4"), "testsrc2", 2);
    const r = await faceHold(PORTRAIT, [none], opts);
    expect(r.verdict).toBe("held for machine check");
    expect(r.shots[0]!.median).toBeNull();
    expect(r.reason).toContain("0 of");
    const gone = await faceHold(join(d, "nothing.png"), [none], opts)
      .catch((e) => e);
    expect(gone).toBeInstanceOf(VideoToolsError);
  });

  live("a reference with no face holds every shot", async () => {
    const d = tmp();
    const same = stillClip(join(d, "same.mp4"), PORTRAIT, "null");
    const ref = join(d, "ref.png");
    const blank = clip(join(d, "b.mp4"), "color=c=gray", 1);
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", blank,
      "-frames:v", "1", ref]);
    const r = await faceHold(ref, [same], opts);
    expect(r.verdict).toBe("held for machine check");
    expect(r.reason).toContain("no face found in the reference");
  });
});
