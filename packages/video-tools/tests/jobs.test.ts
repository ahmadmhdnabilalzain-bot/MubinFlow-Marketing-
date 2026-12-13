// End to end: runs the real Python job on generated media. Needs the
// packages in py/requirements.txt; set VIDEO_TOOLS_PYTHON to that Python.
import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import {
  beatGrid, loudnessReport, pythonPath, shotList, snapCuts,
  VideoToolsError,
} from "../src";
import { clickTrack, threeShots, tmp, tone } from "./media";

const ready = spawnSync(pythonPath(), ["-c", "import scenedetect, librosa"])
  .status === 0;
const live = ready ? it : it.skip;

describe("video job", () => {
  live("finds the cuts and writes thumbnail candidates", async () => {
    const dir = tmp();
    const cuts = threeShots(join(dir, "v.mp4"));
    const out = await shotList(join(dir, "v.mp4"),
      { thumbnailDir: join(dir, "t") });
    expect(out.shots).toHaveLength(3);
    out.shots.slice(1).forEach((s, i) =>
      expect(Math.abs(s.start - cuts[i]!)).toBeLessThan(0.1));
    const path = out.shots[1]!.thumbnails[0]!.path!;
    expect(existsSync(path)).toBe(true);
  });

  live("finds beats and snaps cuts to them", async () => {
    const dir = tmp();
    const truth = clickTrack(join(dir, "c.wav"), 120, 16);
    const grid = await beatGrid(join(dir, "c.wav"));
    expect(grid.beats.length).toBeGreaterThan(truth.length / 2 - 2);
    const [s] = snapCuts([3.07], grid);
    expect(s!.on).not.toBe("none");
    expect(Math.abs(s!.to - 3)).toBeLessThan(0.1);
    expect(snapCuts([3.07], grid, { toleranceS: 0.001 })[0]!.on)
      .toBe("none");
  });

  live("reports loudness per platform", async () => {
    const dir = tmp();
    tone(join(dir, "t.wav"), -19.3);
    const r = await loudnessReport(join(dir, "t.wav"),
      ["youtube", "broadcast-eu"]);
    expect(Math.abs(r.measured.integrated + 23)).toBeLessThan(0.5);
    expect(r.platforms.map((p) => p.status))
      .toEqual(["gain-only", "ok"]);
  });

  live("a refusal is a typed error", async () => {
    await expect(beatGrid("/no/such/file.wav"))
      .rejects.toBeInstanceOf(VideoToolsError);
  });
});
