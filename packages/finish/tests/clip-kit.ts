// Made-up clips for the grade, stabilise and denoise proofs, written
// with ffmpeg from its own test patterns: no real footage, no network.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const run = (args: string[]) => execFileSync("ffmpeg",
  ["-v", "error", "-y", ...args], { maxBuffer: 1 << 28 });
const X264 = ["-c:v", "libx264", "-crf", "10", "-pix_fmt", "yuv420p"];

/** A steady picture with real detail, as a PNG. */
export function still(file: string) {
  run(["-f", "lavfi", "-i", "testsrc2=size=960x720:rate=1", "-frames:v",
    "1", file]);
}

/** The still filmed by a hand that shakes: the crop window jumps by a
 * few pixels each frame, the same way on every run. */
export function shaky(still_: string, file: string) {
  const x = "'160+14*sin(n*1.9)+8*sin(n*0.7+1)'";
  const y = "'120+11*sin(n*2.3+2)+6*sin(n*0.9)'";
  run(["-loop", "1", "-framerate", "25", "-i", still_, "-t", "3", "-vf",
    `crop=640:480:x=${x}:y=${y}`, ...X264, file]);
}

/** The same still, held steady, with grain on every frame. */
export function grainy(still_: string, file: string) {
  run(["-loop", "1", "-framerate", "25", "-i", still_, "-t", "2", "-vf",
    "crop=640:480:160:120,noise=alls=22:allf=t+u:all_seed=7", ...X264,
    file]);
}

/** A steady, clean clip. */
export function steady(still_: string, file: string) {
  run(["-loop", "1", "-framerate", "25", "-i", still_, "-t", "2", "-vf",
    "crop=640:480:160:120", ...X264, file]);
}

/** A `.cube` look: each channel mapped by `f`, size 17. */
export function writeCube(file: string,
  f: (r: number, g: number, b: number) => [number, number, number]) {
  const n = 17;
  const rows: string[] = ["TITLE \"test look\"", `LUT_3D_SIZE ${n}`];
  for (let b = 0; b < n; b++) for (let g = 0; g < n; g++) {
    for (let r = 0; r < n; r++) {
      const o = f(r / (n - 1), g / (n - 1), b / (n - 1));
      rows.push(o.map((v) => Math.min(1, Math.max(0, v)).toFixed(6))
        .join(" "));
    }
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, rows.join("\n") + "\n");
}
