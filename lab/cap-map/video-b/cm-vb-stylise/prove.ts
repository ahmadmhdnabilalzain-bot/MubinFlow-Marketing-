// Live proof of cm-vb-stylise: each look is applied to 30 frames of a
// stand-in plate (a dusk skyline and road, drawn here, 540 x 960), by
// the family's own finish steps. Writes one sheet, one mp4 a look and
// the timings. No model, no fal, no spend.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolveFinishProps, seedOf, type FinishImage }
  from '../../../../packages/studio/src/finish';
import { LOOKS, FRAME_BUDGET_MS }
  from '../../../../packages/studio/src/families/stylise';
import { encodePng, fromLinear, toLinear, type Raw }
  from '../../../../packages/studio/src/pngcodec';

const W = 540;
const H = 960;
const FRAMES = 30;
const OUT = new URL('./', import.meta.url).pathname;

type Rgb = [number, number, number];
const mix = (a: Rgb, b: Rgb, t: number): Rgb =>
  [0, 1, 2].map((k) => a[k]! + (b[k]! - a[k]!) * t) as Rgb;

/** The plate at one frame: dusk sky, a sun, towers with lit windows,
 * a road with car lights that travel. Colours in sRGB 0 to 255. */
function plate(f: number): Raw {
  const rgba = new Uint8Array(W * H * 4);
  const towers = [[40, 520, 90], [150, 420, 70], [235, 300, 55],
    [300, 560, 100], [420, 470, 85]];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let c: Rgb = mix([36, 40, 92], [236, 150, 92], y / (H * 0.62));
      const sun = Math.hypot(x - 360, y - (470 + f * 2));
      if (sun < 70) c = mix(c, [255, 222, 150], 0.9);
      for (const [tx, top, tw] of towers) {
        const t = H - 1 - (top as number) - 200;
        if (x >= (tx as number) && x < (tx as number) + (tw as number)
          && y > t) {
          const lit = ((x >> 3) * 7 + (y >> 4) * 13 + (f >> 3)) % 5 === 0;
          c = lit ? [255, 205, 110] : [22, 26, 48];
        }
      }
      if (y > H * 0.82) c = [44, 46, 58];
      const lane = (x * 3 + f * 18) % 150;
      if (y > H * 0.86 && y < H * 0.88 && lane < 26) c = [255, 70, 60];
      const i = (y * W + x) * 4;
      rgba[i] = c[0]; rgba[i + 1] = c[1]; rgba[i + 2] = c[2];
      rgba[i + 3] = 255;
    }
  }
  return { width: W, height: H, rgba };
}

function mp4(name: string, frames: Raw[]): void {
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f',
    'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', '30', '-i',
    '-', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-crf', '20',
    `${OUT}${name}.mp4`], { input: Buffer.concat(
    frames.map((fr) => Buffer.from(fr.rgba))), maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr}`);
}

/** Tiles side by side, each shrunk to a quarter by taking every 2nd px. */
function sheet(tiles: Raw[]): Raw {
  const tw = W / 2;
  const th = H / 2;
  const rgba = new Uint8Array(tw * tiles.length * th * 4);
  tiles.forEach((t, n) => {
    for (let y = 0; y < th; y++) {
      for (let x = 0; x < tw; x++) {
        const s = ((y * 2) * W + x * 2) * 4;
        const d = (y * tw * tiles.length + n * tw + x) * 4;
        for (let k = 0; k < 4; k++) rgba[d + k] = t.rgba[s + k] as number;
      }
    }
  });
  return { width: tw * tiles.length, height: th, rgba };
}

mkdirSync(OUT, { recursive: true });
const plates = Array.from({ length: FRAMES }, (_, f) => plate(f));
const rows: string[] = [];
const tiles: Raw[] = [plates[14] as Raw];
writeFileSync(`${OUT}plate.png`, encodePng(plates[14] as Raw));
mp4('plate', plates);
for (const look of LOOKS) {
  const pr = resolveFinishProps(look.step, look.props);
  const done: Raw[] = [];
  const ms: number[] = [];
  for (let f = 0; f < FRAMES; f++) {
    const img: FinishImage = toLinear(plates[f] as Raw);
    const t0 = performance.now();
    look.step.apply(img, pr, { frame: f, fps: 30, seed: seedOf(look.id),
      canvas: { width: W, height: H, fps: 30, frames: FRAMES } });
    ms.push(performance.now() - t0);
    done.push(fromLinear(img));
  }
  tiles.push(done[14] as Raw);
  mp4(look.id, done);
  const total = ms.reduce((a, b) => a + b, 0);
  const worst = Math.max(...ms);
  const ok = worst < FRAME_BUDGET_MS;
  rows.push(`${look.id} step=${look.step.meta.id} frames=${FRAMES} `
    + `mean_ms=${(total / FRAMES).toFixed(1)} worst_ms=${worst.toFixed(1)} `
    + `budget_ms=${FRAME_BUDGET_MS} ${ok ? 'within' : 'OVER'}`);
}
writeFileSync(`${OUT}sheet.png`, encodePng(sheet(tiles)));
writeFileSync(`${OUT}timings.txt`, `${rows.join('\n')}\n`);
console.log(rows.join('\n'));
