// Prepares a blind comparison packet for the paid judge. It copies our
// screens and a leader's screens under neutral names, in a random (but
// seeded) order, with a rubric and a private key. It calls no model.
import fs from 'node:fs';
import path from 'node:path';
import { judgeText } from '../lib/ui-bans.mjs';

const IMG = /\.(png|jpe?g|webp)$/i;

/** A small deterministic generator, so a packet can be rebuilt. */
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

const stems = (dir) => new Map(fs.readdirSync(dir).filter((f) =>
  IMG.test(f)).map((f) => [path.parse(f).name, f]));

export const RUBRIC = `# Blind comparison

Each pair shows two screens of a product, A and B. You do not know who
made either. For each pair, judge on these axes, 1 to 10 for each side:

1. Type: scale, weight, spacing, Arabic and Latin pairing
2. Layout: rhythm, density, alignment, use of space
3. Colour: restraint, contrast, one accent
4. Surfaces: borders, depth, consistency
5. Detail: states, icons, empty and loading, polish
6. Clarity: is the next action obvious
7. Phone fit: touch size, reach, overflow
8. Overall: which looks made by a larger, more careful company

Then say which side is better overall, and the three changes that would
close the gap on the weaker side. Do not guess who made them.
`;

/** Pairs screens that share a file stem in both folders. */
export function buildPacket({ ours, leaders, out, seed = 1 }) {
  const a = stems(ours);
  const b = stems(leaders);
  const names = [...a.keys()].filter((k) => b.has(k)).sort();
  if (names.length === 0) throw new Error(
    'no screen has the same file name in both folders');
  const rand = rng(seed);
  fs.mkdirSync(out, { recursive: true });
  const key = [];
  const list = [];
  names.forEach((name, i) => {
    const oursFirst = rand() < 0.5;
    const id = String(i + 1).padStart(2, '0');
    const sides = oursFirst
      ? { A: [ours, a.get(name)], B: [leaders, b.get(name)] }
      : { A: [leaders, b.get(name)], B: [ours, a.get(name)] };
    const files = {};
    for (const [side, [dir, f]] of Object.entries(sides)) {
      const to = `pair-${id}-${side}${path.extname(f).toLowerCase()}`;
      fs.copyFileSync(path.join(dir, f), path.join(out, to));
      files[side] = to;
    }
    list.push({ pair: id, ...files });
    key.push({ pair: id, screen: name, ours: oursFirst ? 'A' : 'B' });
  });
  fs.writeFileSync(path.join(out, 'packet.json'),
    JSON.stringify({ pairs: list }, null, 1));
  fs.writeFileSync(path.join(out, 'key.private.json'),
    JSON.stringify({ seed, key }, null, 1));
  fs.writeFileSync(path.join(out, 'rubric.md'), RUBRIC + '\n## Banned '
    + 'patterns\n\n' + judgeText(['visual', 'flow']) + '\n');
  return { pairs: list.length };
}
