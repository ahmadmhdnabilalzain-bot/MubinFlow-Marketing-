#!/usr/bin/env node
// Counts want-against-fear markers in buyer statements, one per line,
// so tensions can be clustered by evidence, not by feel.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

export const MARKERS = ['but', 'wish', 'worried', 'worry', 'afraid',
  'should have', 'always', 'never', 'not sure', 'what if', 'too much',
  'hassle', "don't trust", 'nobody', 'again'];

export function countMarkers(lines) {
  const rows = lines.map((l) => l.trim()).filter(Boolean);
  const counts = Object.fromEntries(MARKERS.map((m) => [m, 0]));
  let marked = 0;
  for (const row of rows) {
    const t = ` ${row.toLowerCase().replace(/[^\p{L}\p{N}' ]/gu, ' ')} `;
    let hit = false;
    for (const m of MARKERS) {
      if (t.includes(` ${m} `)) { counts[m] += 1; hit = true; }
    }
    if (hit) marked += 1;
  }
  const top = Object.entries(counts).filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1]);
  return { statements: rows.length, marked, top,
    enough: rows.length >= 30 };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  const r = countMarkers(fs.readFileSync(file, 'utf8').split('\n'));
  console.log(`${r.statements} statements, ${r.marked} carry a marker` +
    (r.enough ? '' : ' (under 30: provisional)'));
  for (const [m, n] of r.top) console.log(`${n}\t${m}`);
}
