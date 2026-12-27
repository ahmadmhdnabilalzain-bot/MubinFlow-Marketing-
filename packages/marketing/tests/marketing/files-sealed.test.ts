// A film the system makes is kept without an edit list (the delivery
// profiles refuse one), with its picture and sound still together.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, expect, test } from "vitest";
import { marketingMemoryFiles } from "../../src/marketing/memory/files";

const dir = mkdtempSync(path.join(os.tmpdir(), "sealed-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));
const at = (n: string) => path.join(dir, n);
const run = (cmd: string, args: string[]) =>
  execFileSync(cmd, args, { maxBuffer: 1 << 28 });
const ff = (...a: string[]) => run("ffmpeg", ["-v", "error", "-y", ...a]);

const clock = { now: async () => ({ ok: true as const,
  instant: "2027-01-05T08:00:00.000Z" }) };
const files = marketingMemoryFiles(clock as never);

/** A flash and a click, both at one second, muxed as the studio does. */
function film(fps: number, sound: boolean) {
  const picture = at(`v${fps}.mp4`);
  ff("-f", "lavfi", "-i", `color=black:s=160x120:r=${fps}:d=2,drawbox=`
    + `color=white:t=fill:enable='between(n,${fps},${fps}+1)'`, "-c:v",
  "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", picture);
  if (!sound) return picture;
  const wav = at("a.wav"), out = at(`film${fps}.mp4`);
  ff("-f", "lavfi", "-i", "aevalsrc='if(between(t,1,1.005),0.9*sin(2*PI*"
    + "2000*t),0)':s=48000:d=2", "-c:a", "pcm_s16le", wav);
  ff("-i", picture, "-i", wav, "-c:v", "copy", "-af", "apad", "-c:a",
    "aac", "-b:a", "192k", "-t", "2", out);
  return out;
}

const probe = (f: string, ...a: string[]) => JSON.parse(String(run(
  "ffprobe", ["-v", "error", "-of", "json", ...a, f])));

/** What a viewer meets: each frame's light, and when the click sounds. */
function met(f: string, sound: boolean) {
  const light = [...run("ffmpeg", ["-v", "error", "-i", f, "-vf",
    "scale=1:1,format=gray", "-fps_mode", "passthrough", "-f", "rawvideo",
    "-"])];
  const times = probe(f, "-select_streams", "v", "-show_entries",
    "frame=pts_time", "-show_frames").frames
    .map((x: { pts_time: string }) => Number(x.pts_time));
  const flash = times[light.findIndex((v) => v > 128)] as number;
  const seconds = Number(probe(f, "-show_entries", "format=duration")
    .format.duration);
  if (!sound) return { light, flash, seconds, click: flash };
  const first = Number(probe(f, "-select_streams", "a", "-show_entries",
    "frame=pts_time", "-show_frames").frames[0].pts_time);
  const pcm = run("ffmpeg", ["-v", "error", "-i", f, "-vn", "-ac", "1",
    "-f", "f32le", "-"]);
  let n = 0;
  while (Math.abs(pcm.readFloatLE(n * 4)) < 0.3) n++;
  return { light, flash, seconds, click: first + n / 48000 };
}

async function kept(file: string) {
  const put = await files.putFile("c1", { purpose: "media",
    extension: "mp4", path: file });
  if (!put.ok) throw new Error(put.message);
  const out = at("out.mp4");
  await files.readToFile("c1", put.ref, out);
  return out;
}

beforeAll(() => {
  expect(readFileSync(film(30, true)).includes("edts")).toBe(true);
});

for (const fps of [25, 30, 60]) {
  test(`a film with sound at ${fps} fps keeps sound on picture`,
    async () => {
      const made = film(fps, true);
      const was = met(made, true);
      const out = await kept(made);
      expect(readFileSync(out).includes("edts")).toBe(false);
      const now = met(out, true);
      expect(Math.abs(now.click - now.flash)).toBeLessThan(1 / fps);
      expect(now.light).toEqual(was.light);
      expect(Math.abs(now.seconds - was.seconds)).toBeLessThan(1 / fps);
    });
}

test("a silent film is sealed with the same frames and length",
  async () => {
    const made = film(30, false);
    const was = met(made, false);
    const out = await kept(made);
    expect(readFileSync(out).includes("edts")).toBe(false);
    expect(met(out, false)).toEqual(was);
  });

test("bytes that are no film are kept as they came", async () => {
  writeFileSync(at("bad.mp4"), "not a film, edts");
  const out = await kept(at("bad.mp4"));
  expect(String(readFileSync(out))).toBe("not a film, edts");
});

test("what a client sends in is not rewritten", async () => {
  const sent = readFileSync(film(30, true));
  const put = await files.put("c1", { purpose: "media", extension: "mp4",
    bytes: new Uint8Array(sent) });
  if (!put.ok) throw new Error(put.message);
  await files.readToFile("c1", put.ref, at("sent.mp4"));
  expect(readFileSync(at("sent.mp4")).equals(sent)).toBe(true);
});
