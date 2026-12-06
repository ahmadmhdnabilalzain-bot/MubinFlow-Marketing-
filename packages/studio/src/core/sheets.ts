// Draws the six onion-skin sheets of docs/research/s3-core-frames/.
// Run: npx tsx packages/studio/src/core/sheets.ts
// Needs only the pre-installed Chromium (found by ../browser.ts).
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { findChromium } from '../browser';
import { ease, type EaseName } from '../easing';
import { springAt } from './spring';
import { COL, onion, strip, svg, text } from './sheets-svg';
import { sheetBounce, sheetGrid, sheetStagger } from './sheets-more';
import { moveThenOvershoot } from './settle';

const OUT = path.resolve(
  new URL('.', import.meta.url).pathname,
  '../../../../docs/research/s3-core-frames');

const frames = (n: number): number[] =>
  Array.from({ length: n + 1 }, (_, i) => i);
const W = 1100;
const X = 250;
const TW = 780;

interface Row { label: string; values: number[] }

function rows(title: string, sub: string, list: Row[], lo: number, hi: number) {
  const out = [text(24, 28, title, COL.text, 16), text(24, 48, sub, COL.dim)];
  list.forEach((r, i) => {
    const y = 70 + i * 92;
    const t = { x: X, y, w: TW, lo, hi };
    out.push(text(24, y + 24, r.label), onion(t, r.values),
      strip({ ...t, y: y + 44 }, r.values));
  });
  return svg(W, 70 + list.length * 92 + 8, out.join(''));
}

function curves(): string {
  const names: EaseName[] = ['standard', 'decelerate', 'accelerate',
    'emphasised', 'expoOut', 'backOut'];
  const list = names.map((n) => ({
    label: `${n} (12 frames)`,
    values: frames(12).map((f) => ease(n, f / 12)),
  }));
  return rows('1 Curves: one plate, frames 0 to 12',
    'Dense where slow, open where fast. Dashed line is the target.',
    list, -0.02, 1.12);
}

function springs(): string {
  const set = [[100, 10], [200, 20], [200, 28], [300, 30], [400, 18]];
  const list = set.map(([k, c]) => ({
    label: `spring k ${k}, c ${c} (30 frames)`,
    values: frames(30).map((f) =>
      springAt({ stiffness: k as number, damping: c as number }, f)),
  }));
  return rows('2 Springs: one plate, frames 0 to 30',
    'Peaks past the dashed line show the overshoot; then it settles.',
    list, -0.02, 1.25);
}

function overshoot(): string {
  const ac = (p: number): number => ease('accelerate', p);
  const set = [[3, 5], [2, 4], [4, 8], [3, 8]];
  const list = set.map(([fr, de]) => ({
    label: `settle freq ${fr}, decay ${de}`,
    values: frames(36).map((f) => moveThenOvershoot(
      0, 1, 12, ac, f, { freq: fr as number, decay: de as number })),
  }));
  return rows('3a Settle: a move of 12 frames, then the overshoot',
    'Accelerate curve in, so the speed at the join is carried through.',
    list, -0.02, 1.34);
}

async function main(): Promise<void> {
  const exe = findChromium();
  if (!exe) throw new Error('no Chromium found');
  fs.mkdirSync(OUT, { recursive: true });
  const sheets: [string, string, number, number][] = [
    ['1-curves', curves(), W, 0], ['2-springs', springs(), W, 0],
    ['3-overshoot', overshoot(), W, 0],
    ['4-bounce', sheetBounce(), W, 0], ['5-stagger', sheetStagger(), W, 0],
    ['6-grid', sheetGrid(), W, 0],
  ];
  const browser = await chromium.launch({
    executablePath: exe, args: ['--no-sandbox'],
  });
  for (const [name, body] of sheets) {
    const h = Number(/height="(\d+)"/.exec(body)?.[1]);
    const page = await browser.newPage({ viewport: { width: W, height: h } });
    await page.setContent(`<body style="margin:0">${body}</body>`);
    await page.screenshot({
      path: path.join(OUT, `${name}.jpg`), type: 'jpeg', quality: 66,
    });
    await page.close();
  }
  await browser.close();
}

void main();
