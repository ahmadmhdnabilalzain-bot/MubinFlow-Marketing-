// The stand-in picture maker of a dry logo order (no paid call, no
// model): flat synthetic shapes on white, so the whole road can run.
// Never delivered to a client.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { letterName } from './lettering-pick.mjs';

const req = createRequire(new URL('../../packages/vectorise/package.json',
  import.meta.url));
const { createCanvas, Path2D } = req('@napi-rs/canvas');

const circle = (x, y, r) => `M${x + r} ${y}a${r} ${r} 0 1 0 ${-2 * r} 0a${
  r} ${r} 0 1 0 ${2 * r} 0z`;
/** Ten unlike shapes on a 1000 square, filled even-odd. */
export const SHAPES = [
  'M150 500a350 350 0 0 1 700 0v350H640V500a140 140 0 0 0-280 0v350H150z',
  'M120 180h760v200H600v470H400V380H120z',
  `${circle(500, 500, 380)}M500 270L730 670H270z`,
  'M180 180h640L500 520 820 860H180L500 520z',
  `${circle(320, 320, 190)}${circle(680, 320, 190)}M130 600h740v220H130z`,
  'M500 100L900 420 760 880H240L100 420z'
    + 'M400 450h200v200H400z',
  'M150 150h230v470h470v230H150z',
  'M500 120L880 880H640L500 580 360 880H120z',
  `${circle(500, 300, 180)}M160 560h680v120a340 200 0 0 1-680 0z`,
  'M140 140h720v720H640V360H360v500H140z',
];

export function shapePicture(n) {
  const c = createCanvas(1024, 1024), x = c.getContext('2d');
  x.fillStyle = '#ffffff';
  x.fillRect(0, 0, 1024, 1024);
  x.fillStyle = '#111111';
  x.fill(new Path2D(SHAPES[n % SHAPES.length]), 'evenodd');
  return c.toBuffer('image/png');
}

/** The idea of the stand-in shape `n`. */
export const standInIdea = (n) => ({
  says: `stand-in: the idea of shape number ${n}`,
  why: 'stand-in record of the dry run, not a real brand reason',
  rivals: ['cups and beans'],
  subject: `stand-in flat shape number ${n}` });

/** A stand-in guide record under `out`, for the dry run and tests. */
export function standInGuide(out) {
  const root = path.join(out, 'stand-in-root');
  const dir = path.join(root, 'org', 'guide-coverage', 'nb3');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.json'),
    JSON.stringify({ model: 'nano_banana_3', standIn: true }));
  return root;
}

/** The ports of the dry run. `root` holds a stand-in guide record: the
 * real records are what a paid run needs (5aw). */
export const standInSymbols = (root) => ({
  model: 'nano_banana_3', maxUsd: 5, root,
  picture: async (request) => ({ costUsd: 0, bytes: shapePicture(
    Number(/number (\d+)/.exec(request.body.prompt)[1])) }),
  judge: async () => ({ verdict: 'approve',
    reasons: ['ready to judge (4oj): not judged by an agent'] }),
  read: async () => '',
  letter: (name) => letterName({ ...name,
    judge: async () => ({ ok: true,
      reasons: ['ready to judge (4oj): not judged by an agent'] }),
    ask: async (task) => JSON.stringify({
      choice: /^([a-z]+-(?:\d+|all)):/m.exec(task)[1],
      why: 'the stand-in choice of the dry run' }) }),
});
