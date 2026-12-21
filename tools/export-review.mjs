#!/usr/bin/env node
// Review of a delivered film, from the file alone. Exit 1 when the file
// differs from what was asked or from the web master; cues to look at
// are printed but never fail it.
//   node tools/export-review.mjs film.mp4 [--web] [--fps 60]
//     [--size 1920x1080] [--seconds 24] [--minimum 20] [--silent]
//     [--max-peak -1] [--out report.json]
//   node tools/export-review.mjs --color-only proof.mp4
// --web asks for the web master: H.264 yuv420p progressive, limited
// range, Rec.709 tags (container and first picture), square pixels,
// stereo AAC at 48 kHz, audio within half a frame of the picture.
// Method idea: see tools/NOTICE. No model call, no network.
import fs from 'node:fs';
import { exportReview, colourOnly } from './lib/export-review.mjs';

const args = process.argv.slice(2);
const flag = (n) => {
  const i = args.indexOf(`--${n}`);
  return i < 0 ? false : args.splice(i, 1).length > 0;
};
const value = (n) => {
  const i = args.indexOf(`--${n}`);
  return i < 0 ? undefined : args.splice(i, 2)[1];
};
const num = (v) => v === undefined ? undefined : Number(v);

async function main() {
  const web = flag('web'), silent = flag('silent');
  const colour = flag('color-only');
  const o = { web, silent, fps: num(value('fps')), size: value('size'),
    seconds: num(value('seconds')), minimum: num(value('minimum')),
    maxPeak: num(value('max-peak')) };
  const out = value('out');
  const [file] = args;
  if (!file) throw new Error('usage: export-review.mjs film.mp4 [--web] '
    + '[--fps n] [--size WxH] [--seconds s] [--silent] [--out f.json]');
  if (out && fs.existsSync(out)) throw new Error(`${out} exists`);
  const r = colour ? colourOnly(file) : await exportReview(file, o);
  const text = JSON.stringify(r, null, 2);
  if (out) fs.writeFileSync(out, text);
  console.log(text);
  process.exitCode = r.errors.length ? 1 : 0;
}
main().catch((e) => { console.error(e.message); process.exit(2); });
