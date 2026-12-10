// Stand-ins only: a flat blue "generated" shot and a flat red "product
import fs from "node:fs";
// picture" made on the spot. No paid call.
import { describe, expect, it } from "vitest";
import { ff, ffmpeg, rgbAt } from "../src/ff";
import { plateFilter, plateLock, refusePlate } from "../src/plate-lock";
import { work } from "./support/env";

async function standIns(dir: string) {
  const video = `${dir}/shot.mp4`; const product = `${dir}/product.png`;
  await ffmpeg(["-f", "lavfi", "-i", "color=c=blue:s=320x180:d=2:r=10",
    "-pix_fmt", "yuv420p", video]);
  await ffmpeg(["-f", "lavfi", "-i", "color=c=red:s=100x100",
    "-frames:v", "1", product]);
  return { video, product };
}
const px = (f: Uint8Array, x: number, y: number) =>
  Array.from(f.slice((y * 320 + x) * 3, (y * 320 + x) * 3 + 3));

describe("product plate-lock", () => {
  it("places the picture and follows the track", async () => {
    const dir = work("plate-lock");
    const s = await standIns(dir);
    const out = `${dir}/out.mp4`;
    const why = await plateLock({ ...s, out, track: [
      { t: 0, x: 10, y: 20, w: 40 }, { t: 1, x: 110, y: 20, w: 40 }] });
    expect(why).toBeNull();
    const a = await rgbAt(out, 0, 320, 180);
    const b = await rgbAt(out, 1, 320, 180);
    // the picture's pixels at the start, and the plain shot elsewhere
    expect(px(a, 30, 40)[0]).toBeGreaterThan(200);
    expect(px(a, 130, 40)[2]).toBeGreaterThan(200);
    // one second on it has moved a hundred pixels to the right
    expect(px(b, 130, 40)[0]).toBeGreaterThan(200);
    expect(px(b, 30, 40)[2]).toBeGreaterThan(200);
  });
  it("keeps the shot's own sound", async () => {
    const dir = work("plate-sound");
    const s = await standIns(dir);
    const withSound = `${dir}/sound.mp4`; const out = `${dir}/out.mp4`;
    await ffmpeg(["-i", s.video, "-f", "lavfi", "-i",
      "sine=frequency=440:duration=2", "-c:v", "copy", "-c:a", "aac",
      "-shortest", withSound]);
    const track = [{ t: 0, x: 10, y: 20, w: 40 }];
    expect(await plateLock({ ...s, video: withSound, out, track }))
      .toBeNull();
    const probe = await ff("ffprobe", ["-v", "error", "-select_streams",
      "a", "-show_entries", "stream=codec_name", "-of", "csv=p=0", out]);
    expect(probe.out.trim()).toBe("aac");
    // a silent shot stays silent, and still renders
    const quiet = `${dir}/quiet.mp4`;
    expect(await plateLock({ ...s, out: quiet, track })).toBeNull();
    const none = await ff("ffprobe", ["-v", "error", "-select_streams",
      "a", "-show_entries", "stream=codec_name", "-of", "csv=p=0", quiet]);
    expect(none.out.trim()).toBe("");
  });
  it("refuses a missing product picture, an empty or bad track", () => {
    const base = { video: "a.mp4", product: "/nope.png", out: "o.mp4" };
    expect(refusePlate({ ...base, track: [] })).toMatch(/missing/);
    const dir = work("plate-refuse");
    fs.writeFileSync(`${dir}/a.mp4`, "x");
    fs.writeFileSync(`${dir}/p.png`, "x");
    const ok = { video: `${dir}/a.mp4`, product: `${dir}/p.png`, out: "o" };
    expect(refusePlate({ ...ok, track: [] })).toMatch(/no track/);
    expect(refusePlate({ ...ok, track: [{ t: 0, x: 0, y: 0, w: 0 }] }))
      .toMatch(/not a position/);
    expect(refusePlate({ ...ok, track: [{ t: 1, x: 0, y: 0, w: 5 },
      { t: 1, x: 0, y: 0, w: 5 }] })).toMatch(/rise/);
  });
  it("builds a filter that only scales and moves the picture", () => {
    const f = plateFilter([{ t: 0, x: 1, y: 2, w: 30 }]);
    expect(f).toContain("overlay=");
    expect(f).not.toMatch(/drawtext|inpaint|delogo/);
  });
});
