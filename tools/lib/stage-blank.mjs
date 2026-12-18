// Is the stage of a HorizonX tool capture blank or a spinner? A
// capture is a desktop picture (1100x700 or 1280x800) or a 390x844
// phone picture (or 2x). The stage is the middle column of the desktop
// page and the band under the phone's top bar; the cookie notice and
// the promo card sit below the rows read here.
//   spinner: everything that is not the stage's main colour (its
//            median, within 6/255 per channel) sits in one box of at
//            most 64 px each way (so the rest, 97% or more, is flat).
//   blank:   99.5% or more is one colour and it is not a spinner.
//   drawn:   anything else.
import fs from 'node:fs';
import { decodePng } from './texture/png.mjs';

export const TOLERANCE = 6;
export const BLANK_SHARE = 0.995;
export const SPINNER_PX = 64;

/** Stage box {x0,y0,x1,y1} for a picture of this size, or null. A
 * phone picture is 390x844 (or 2x); a desktop one is 1100x700 or
 * 1280x800: the stage is the middle column, between the side panels,
 * above the promo card. */
export function stageBox(width, height) {
  const k = width / 390;
  if (Number.isInteger(k) && k >= 1 && height === 844 * k) {
    return { x0: 10 * k, y0: 80 * k, x1: width - 10 * k, y1: 540 * k };
  }
  if ([[1100, 700], [1280, 800]].some(([w, h]) => w === width
    && h === height)) {
    return { x0: 395, y0: 25, x1: width - 335, y1: height - 320 };
  }
  return null;
}

const median = (v) => v.sort((a, b) => a - b)[v.length >> 1];

/** {near, blob} for a box of a decoded PNG (default: its stage). */
export function stageStats(png, area = stageBox(png.width, png.height)) {
  const box = area;
  if (!box) throw new Error(`no stage for a ${png.width}x${png.height} `
    + 'picture');
  const ch = png.channels;
  const at = (x, y) => (y * png.width + x) * ch;
  const sample = [[], [], []];
  for (let y = box.y0; y < box.y1; y += 3) {
    for (let x = box.x0; x < box.x1; x += 3) {
      for (let c = 0; c < 3; c++) sample[c].push(png.data[at(x, y) + c]);
    }
  }
  const mid = sample.map(median);
  let same = 0, total = 0;
  let minX = 1e9, minY = 1e9, maxX = -1, maxY = -1;
  for (let y = box.y0; y < box.y1; y++) {
    for (let x = box.x0; x < box.x1; x++) {
      total += 1;
      const i = at(x, y);
      if (Math.abs(png.data[i] - mid[0]) <= TOLERANCE
        && Math.abs(png.data[i + 1] - mid[1]) <= TOLERANCE
        && Math.abs(png.data[i + 2] - mid[2]) <= TOLERANCE) {
        same += 1;
        continue;
      }
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    }
  }
  const k = png.height % 844 === 0 ? png.width / 390 : 1;
  const blob = maxX < 0 ? { w: 0, h: 0 }
    : { w: (maxX - minX + 1) / k, h: (maxY - minY + 1) / k };
  return { near: same / total, blob };
}

/** 'blank', 'spinner' or 'drawn' for stats from stageStats. */
export function verdict(s) {
  const small = s.blob.w <= SPINNER_PX && s.blob.h <= SPINNER_PX;
  if (s.blob.w > 0 && small) return 'spinner';
  if (s.near >= BLANK_SHARE) return 'blank';
  return 'drawn';
}

/** Verdict and stats of a PNG file. */
export function judgeFile(file, area) {
  const s = stageStats(decodePng(fs.readFileSync(file)), area);
  return { ...s, verdict: verdict(s) };
}
