// The bounce, stagger and grid sheets (see sheets.ts).
import { ease } from '../easing';
import { bounceHeight, squashStretch } from './settle';
import { stagger, type StaggerFrom } from './stagger';
import { COL, f1, plate, svg, text } from './sheets-svg';

const R = 14;
const SETS = [
  { strength: 0.5, bounces: 4, squash: 2 },
  { strength: 0.3, bounces: 3, squash: 1 },
  { strength: 0.6, bounces: 5, squash: 3 },
];
const LEN = 36;
const DROP = 200;

function bouncePose(s: typeof SETS[number], f: number) {
  const p = f / LEN;
  const { sx, sy } = squashStretch(s, p);
  const cy = 90 + DROP - R * sy - bounceHeight(s, p) * DROP;
  return { cy, sx, sy };
}

export function sheetBounce(): string {
  const out = [
    text(24, 28, '3b Bounce: 36 frames, three settings', COL.text, 16),
    text(24, 48, 'Left: every frame over each other. Below: every 2nd frame.',
      COL.dim)];
  SETS.forEach((s, i) => {
    const x0 = 24 + i * 355;
    out.push(`<rect x="${x0}" y="70" width="330" height="${DROP + 40}" `
      + `rx="6" fill="${COL.lane}"/>`);
    out.push(text(x0 + 8, 88, `strength ${s.strength}, ${s.bounces} bounces, `
      + `squash ${s.squash}`));
    for (let f = 0; f <= LEN; f++) {
      const q = bouncePose(s, f);
      out.push(plate(x0 + 165, q.cy, R, f === LEN ? 0.95 : 0.22,
        f === LEN ? COL.end : COL.plate, q.sx, q.sy));
    }
    for (let f = 0; f <= LEN; f += 2) {
      const bx = x0 + (f / 2) * (330 / 19);
      const q = bouncePose(s, f);
      out.push(`<rect x="${f1(bx)}" y="330" width="16" `
        + `height="${DROP * 0.5 + 8}" fill="${COL.lane}"/>`);
      out.push(plate(bx + 8, 338 + (q.cy - 76) * 0.5, 5, 0.95,
        COL.plate, q.sx, q.sy));
    }
  });
  return svg(1100, 450, out.join(''));
}

const FROMS: StaggerFrom[] = ['first', 'centre', 'edges', 'random'];
const ITEM = 9;

function itemValue(start: number, f: number): number {
  return ease('expoOut', Math.min(1, Math.max(0, (f - start) / ITEM)));
}

export function sheetStagger(): string {
  const out = [
    text(24, 28, '4 Stagger: 8 items, 14 frames spread', COL.text, 16),
    text(24, 48, 'Each row is an item; each item moves 9 frames (expoOut). '
      + 'Left: when each item moves. Right: every 3rd frame.', COL.dim)];
  FROMS.forEach((from, k) => {
    const y0 = 66 + k * 162;
    const r = stagger({
      count: 8, amount: 14, from, seed: 5, itemLength: ITEM,
    });
    out.push(text(24, y0 + 12, `from ${String(from)}, last finish `
      + `${r.lastFinish}`));
    r.frames.forEach((st, i) => {
      const y = y0 + 20 + i * 17;
      out.push(`<rect x="24" y="${y}" width="470" height="15" `
        + `fill="${COL.lane}"/>`);
      const u = 446 / (r.lastFinish + 1);
      out.push(`<rect x="${f1(30 + st * u)}" y="${y + 2}" `
        + `width="${f1(ITEM * u)}" height="11" rx="3" fill="${COL.plate}"/>`);
      for (let c = 0; c <= 9; c++) {
        const bx = 520 + c * 57;
        out.push(`<rect x="${bx}" y="${y}" width="55" height="15" `
          + `fill="${COL.lane}"/>`);
        out.push(plate(bx + 6 + itemValue(st, c * 3) * 43, y + 7.5, 4, 0.95));
      }
    });
  });
  return svg(1100, 66 + 4 * 162, out.join(''));
}

export function sheetGrid(): string {
  const out = [
    text(24, 28, '5 Grid stagger: 4 rows by 6 columns', COL.text, 16),
    text(24, 48, 'From the centre, 12 frames spread, plates scale 0 to 1 '
      + 'in 9 frames. Left: rings of every frame. Right: every 3rd frame.',
    COL.dim)];
  const r = stagger({
    count: 24, amount: 12, from: 'centre', itemLength: ITEM,
    grid: { rows: 4, columns: 6 },
  });
  r.frames.forEach((st, i) => {
    const cx = 24 + 30 + (i % 6) * 60;
    const cy = 70 + 30 + Math.floor(i / 6) * 60;
    for (let f = 0; f <= r.lastFinish; f++) {
      out.push(plate(cx, cy, 26 * itemValue(st, f), 0.12));
    }
  });
  for (let n = 0; n < 9; n++) {
    const f = n * 3;
    const ox = 450 + (n % 3) * 215;
    const oy = 70 + Math.floor(n / 3) * 130;
    out.push(`<rect x="${ox}" y="${oy}" width="200" height="118" `
      + `fill="${COL.lane}"/>`,
      text(ox + 4, oy + 112, `frame ${f}`, COL.dim, 11));
    r.frames.forEach((st, i) => {
      const cx = ox + 17 + (i % 6) * 33;
      const cy = oy + 17 + Math.floor(i / 6) * 25;
      out.push(plate(cx, cy, 12 * itemValue(st, f), 0.95));
    });
  }
  return svg(1100, 70 + 3 * 130 + 10, out.join(''));
}
