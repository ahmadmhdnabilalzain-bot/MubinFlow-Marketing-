// Lip-sync measure. The judging tests need no Python. The live ones
// run the real job on a clip made from the lab portrait with its mouth
// drawn open on a pattern (py/tests/talking.py); they need the
// packages in py/requirements-sync.txt and VIDEO_TOOLS_FACE_MODEL.
import { describe, expect, it } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import {
  judgeSync, pythonPath, SYNC_CORR_MIN, SYNC_OFFSET_MAX_MS, syncCheck,
  type SyncMeasure, VideoToolsError,
} from "../src";
import { ff, tmp, tone } from "./media";

const TALKING = fileURLToPath(new URL("../py/tests/talking.py",
  import.meta.url));
const model = process.env["VIDEO_TOOLS_FACE_MODEL"] ?? "";
const ready = existsSync(model) &&
  spawnSync(pythonPath(), ["-c", "import mediapipe, cv2"]).status === 0;
const live = ready ? it : it.skip;

function talking(dir: string, name: string, shiftMs: number): string {
  const out = join(dir, name);
  execFileSync(pythonPath(), [TALKING, out, "--shift-ms", String(shiftMs)],
    { stdio: "ignore" });
  return out;
}

const base: SyncMeasure = {
  version: 1, fps: 25, frames: 125, faceFrames: 125, faceShare: 1,
  audio: { present: true, peakDb: -6 }, mouthSpread: 0.2,
  correlationAtZero: 0.9, bestOffsetMs: 4, bestCorrelation: 0.9, curve: [],
};
const verdict = (o: Partial<SyncMeasure>) =>
  judgeSync({ ...base, ...o }).verdict;

describe("judging a measurement", () => {
  it("passes a mouth that follows the sound", () => {
    expect(verdict({})).toBe("pass");
    expect(verdict({ bestOffsetMs: -SYNC_OFFSET_MAX_MS })).toBe("pass");
  });

  it("fails a sound that is late or early", () => {
    const late = judgeSync({ ...base, bestOffsetMs: 400 });
    expect(late.verdict).toBe("fail");
    expect(late.reason).toContain("later");
    const early = judgeSync({ ...base, bestOffsetMs: -300 });
    expect(early.reason).toContain("earlier");
  });

  it("fails a mouth that does not follow at all", () => {
    expect(verdict({ bestCorrelation: SYNC_CORR_MIN - 0.01 })).toBe("fail");
    const lost = judgeSync({ ...base, bestOffsetMs: 500,
      bestCorrelation: 0.05 });
    expect(lost.reason).toContain("does not follow");
  });

  it("shows a near-miss correlation to three places, with the limit", () => {
    const near = judgeSync({ ...base, bestCorrelation: 0.398 });
    expect(near.verdict).toBe("fail");
    expect(near.reason).toContain("0.398");
    expect(near.reason).toContain(`limit ${SYNC_CORR_MIN}`);
  });

  it("holds when it cannot judge, and says why", () => {
    const why = (o: Partial<SyncMeasure>) => judgeSync({ ...base, ...o });
    const hold = "held for machine check";
    expect(why({ faceShare: 0.2 })).toMatchObject({ verdict: hold });
    expect(why({ faceShare: 0.2 }).reason).toContain("face");
    expect(why({ audio: { present: false, peakDb: -200 } }).reason)
      .toContain("no sound");
    expect(why({ audio: { present: true, peakDb: -70 } }).reason)
      .toContain("silent");
    expect(why({ mouthSpread: 0.001 }).reason).toContain("never moves");
    expect(why({ frames: 10 }).reason).toContain("film");
    expect(why({ bestOffsetMs: null, bestCorrelation: null }).verdict)
      .toBe(hold);
  });
});

describe("sync check on film", () => {
  live("passes a mouth drawn open at the beat", async () => {
    const dir = tmp();
    const r = await syncCheck(talking(dir, "a.mp4", 0), { model });
    expect(r.verdict).toBe("pass");
    expect(Math.abs(r.bestOffsetMs!)).toBeLessThan(SYNC_OFFSET_MAX_MS);
    expect(r.faceShare).toBeGreaterThan(0.9);
  }, 120_000);

  live("fails the same film with the sound 400 ms late", async () => {
    const dir = tmp();
    const r = await syncCheck(talking(dir, "b.mp4", 400), { model });
    expect(r.verdict).toBe("fail");
    expect(Math.abs(r.bestOffsetMs! - 400)).toBeLessThan(60);
  }, 120_000);

  live("measures the same film to the same numbers twice", async () => {
    const f = talking(tmp(), "same.mp4", 0);
    const a = await syncCheck(f);
    const b = await syncCheck(f);
    expect(b).toEqual(a);
  });

  live("holds a film with no face in it", async () => {
    const dir = tmp();
    const f = join(dir, "c.mp4");
    tone(join(dir, "t.wav"), -12, 4);
    ff(["-f", "lavfi", "-i", "testsrc2=s=320x180:r=25:d=4",
      "-i", join(dir, "t.wav"), "-pix_fmt", "yuv420p", "-shortest", f]);
    const r = await syncCheck(f, { model });
    expect(r.verdict).toBe("held for machine check");
    expect(r.reason).toContain("face");
  }, 120_000);

  live("a missing file is a typed refusal", async () => {
    await expect(syncCheck("/no/such/film.mp4", { model }))
      .rejects.toBeInstanceOf(VideoToolsError);
  });
});
