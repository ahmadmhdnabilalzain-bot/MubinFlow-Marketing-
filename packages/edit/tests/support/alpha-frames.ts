// A made cut-out: a gold ring turning in a 320 x 180 frame, with a
// one-pixel soft edge and a hole through it. Written as PNG frames
// that carry alpha, and again as colour frames plus a grey matte.
import fs from "node:fs";
import path from "node:path";
import { ffmpeg } from "../../src/ff";

const RING = "hypot(X-160+14*sin(N/6)\\,Y-90)";
const ALPHA = `clip(255*min(62.5-${RING}\\,${RING}-29.5)\\,0\\,255)`;
const SRC = (n: number, extra: string) => `color=c=black:s=320x180:r=24:`
  + `d=${n / 24},format=rgba,geq=r='170+70*sin(N/5+X/17)':`
  + `g='125+55*sin(N/5+X/17)':b='40+25*sin(N/5+X/17)':a='${extra}'`;

/** PNG frames with alpha at dir/0001.png and on. */
export async function makeRingFrames(dir: string, n = 24) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  await ffmpeg(["-f", "lavfi", "-i", SRC(n, ALPHA), "-start_number", "1",
    "-pix_fmt", "rgba", path.join(dir, "%04d.png")]);
}

/** The same ring as opaque colour frames and a grey matte. */
export async function makeRingMatte(base: string, n = 24) {
  const colour = path.join(base, "colour"), matte = path.join(base, "matte");
  fs.rmSync(base, { recursive: true, force: true });
  fs.mkdirSync(colour, { recursive: true });
  fs.mkdirSync(matte, { recursive: true });
  await ffmpeg(["-f", "lavfi", "-i", SRC(n, "255"), "-start_number", "1",
    "-pix_fmt", "rgb24", path.join(colour, "%04d.png")]);
  await ffmpeg(["-f", "lavfi", "-i", SRC(n, ALPHA), "-vf",
    "alphaextract,format=gray", "-start_number", "1",
    path.join(matte, "%04d.png")]);
  return { colour, matte };
}
