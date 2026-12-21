import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { animatic, AnimaticError, mediaSeconds } from "../src";
import { ff, tmp, tone } from "./media";

function stills(dir: string, ids: string[]): string[] {
  const colours = ["red", "green", "blue", "yellow", "white", "gray"];
  return ids.map((id, i) => {
    const p = join(dir, `${id}.png`);
    ff(["-f", "lavfi", "-i", `color=c=${colours[i % 6]}:s=320x180`,
      "-frames:v", "1", p]);
    return p;
  });
}

const streams = (f: string) => {
  const probe = (k: string) => {
    return execFileSync("ffprobe", ["-v", "error", "-select_streams", k,
      "-show_entries", "stream=codec_type", "-of", "csv=p=0", f])
      .toString().trim();
  };
  return { video: probe("v"), audio: probe("a") };
};

describe("animatic", () => {
  const ids = ["s1-1", "s1-2", "s2-1"];
  const secs = [3, 4, 3.5];

  it("is as long as the shot seconds added up", () => {
    const dir = tmp();
    const f = stills(dir, ids);
    const shots = ids.map((id, i) =>
      ({ id, seconds: secs[i]!, frame: f[i]! }));
    const r = animatic(shots, join(dir, "a.mp4"),
      { width: 320, height: 180 });
    expect(r.seconds).toBeCloseTo(10.5, 2);
    expect(mediaSeconds(r.path)).toBeCloseTo(10.5, 1);
    expect(r.shots.map((s) => [s.id, s.start, s.end])).toEqual(
      [["s1-1", 0, 3], ["s1-2", 3, 7], ["s2-1", 7, 10.5]]);
    expect(r.audio).toBeNull();
    expect(streams(r.path).audio).toBe("");
  });

  it("refuses a missing frame and names the shot", () => {
    const dir = tmp();
    const f = stills(dir, ["s1-1"]);
    const shots = [{ id: "s1-1", seconds: 2, frame: f[0]! },
      { id: "s1-2", seconds: 2, frame: join(dir, "gone.png") }];
    expect(() => animatic(shots, join(dir, "a.mp4"))).toThrow(
      /shot s1-2 has no frame/);
    expect(() => animatic(shots, join(dir, "a.mp4"))).toThrow(
      AnimaticError);
  });

  it("pads audio shorter than the film", () => {
    const dir = tmp();
    const f = stills(dir, ids);
    const audio = join(dir, "scratch.wav");
    tone(audio, -12, 4);
    const shots = ids.map((id, i) =>
      ({ id, seconds: secs[i]!, frame: f[i]! }));
    const r = animatic(shots, join(dir, "a.mp4"),
      { width: 320, height: 180, audio });
    expect(r.audio).toMatchObject({ padded: true, cut: false });
    expect(streams(r.path).audio).toBe("audio");
    expect(mediaSeconds(r.path)).toBeCloseTo(10.5, 1);
  });

  it("cuts audio longer than the film", () => {
    const dir = tmp();
    const f = stills(dir, ids.slice(0, 1));
    const audio = join(dir, "long.wav");
    tone(audio, -12, 6);
    const r = animatic([{ id: "s1-1", seconds: 2, frame: f[0]! }],
      join(dir, "a.mp4"), { width: 320, height: 180, audio });
    expect(r.audio).toMatchObject({ padded: false, cut: true });
    expect(mediaSeconds(r.path)).toBeCloseTo(2, 1);
  });

  it("refuses no shots, zero seconds and a repeated id", () => {
    const dir = tmp();
    const f = stills(dir, ["a"]);
    const out = join(dir, "a.mp4");
    expect(() => animatic([], out)).toThrow(/no shots/);
    expect(() => animatic([{ id: "a", seconds: 0, frame: f[0]! }], out))
      .toThrow(/needs seconds above zero/);
    const one = { id: "a", seconds: 1, frame: f[0]! };
    expect(() => animatic([one, one], out)).toThrow(/is twice/);
    expect(() => animatic([{ ...one, id: "a'b" }], out))
      .toThrow(/must be letters/);
  });
});

describe("animatic length on awkward seconds", () => {
  it("is within one frame of the seconds asked", () => {
    const dir = tmp();
    const f = stills(dir, ["a", "b"]);
    const r = animatic([{ id: "a", seconds: 1.234, frame: f[0]! },
      { id: "b", seconds: 2.001, frame: f[1]! }], join(dir, "a.mp4"),
    { width: 320, height: 180 });
    expect(Math.abs(r.seconds - 3.235)).toBeLessThan(1 / r.fps);
  });
});

describe("animatic refuses input FFmpeg would choke on", () => {
  const one = (dir: string) => {
    const f = stills(dir, ["a"]);
    return [{ id: "a", seconds: 1, frame: f[0]! }];
  };

  it("a size or rate that is not a whole, even, positive number", () => {
    const dir = tmp();
    const out = join(dir, "a.mp4");
    for (const o of [{ width: 0 }, { width: 641 }, { height: -2 },
      { width: 100.5 }, { fps: 0 }, { fps: -5 }, { fps: Number.NaN }]) {
      expect(() => animatic(one(dir), out, o)).toThrow(AnimaticError);
    }
  });

  it("a shot or a film of absurd length", () => {
    const dir = tmp();
    const out = join(dir, "a.mp4");
    const [s] = one(dir);
    expect(() => animatic([{ ...s!, seconds: 1e9 }], out))
      .toThrow(/too long/);
    expect(() => animatic([{ ...s!, seconds: Infinity }], out))
      .toThrow(AnimaticError);
  });

  it("a frame that is a folder and audio that has no sound", () => {
    const dir = tmp();
    const out = join(dir, "a.mp4");
    const [s] = one(dir);
    expect(() => animatic([{ ...s!, frame: dir }], out))
      .toThrow(/not a file/);
    expect(() => animatic([s!], out, { audio: s!.frame }))
      .toThrow(AnimaticError);
  });
});
