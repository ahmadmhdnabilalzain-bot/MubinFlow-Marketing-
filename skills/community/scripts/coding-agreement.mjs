#!/usr/bin/env node
// Checks two coders' labels on the same comments: agreement and kappa.
// usage: node coding-agreement.mjs sample.json [--json]
// input: {"items":[{"id":"c1","a":"complaint","b":"question"}]}
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const MIN_N = 50; // a spot-check sample smaller than this proves little
const KAPPA_OK = 0.6; // judgment: below this the code book is unclear

export function agreement(items) {
  const n = items.length;
  if (n === 0) return { n, observed: 0, kappa: null, flags: ['no items'] };
  const same = items.filter((i) => i.a === i.b).length;
  const observed = same / n;
  const labels = [...new Set(items.flatMap((i) => [i.a, i.b]))];
  let chance = 0;
  for (const l of labels) {
    const pa = items.filter((i) => i.a === l).length / n;
    const pb = items.filter((i) => i.b === l).length / n;
    chance += pa * pb;
  }
  const kappa = chance === 1 ? null : (observed - chance) / (1 - chance);
  const flags = [];
  if (n < MIN_N) flags.push(`only ${n} items, need ${MIN_N}`);
  if (kappa === null) flags.push('one label only: kappa undefined');
  else if (kappa < KAPPA_OK) flags.push('kappa below 0.6: fix the code book');
  return { n, observed, kappa, flags, labels: labels.length };
}

export function worstPairs(items, top = 3) {
  const c = new Map();
  for (const i of items.filter((x) => x.a !== x.b)) {
    const k = [i.a, i.b].sort().join(' / ');
    c.set(k, (c.get(k) || 0) + 1);
  }
  return [...c.entries()].sort((x, y) => y[1] - x[1]).slice(0, top);
}

function main(argv) {
  const file = argv.find((a) => !a.startsWith('--'));
  if (!file) {
    console.error('usage: coding-agreement.mjs sample.json [--json]');
    return 2;
  }
  const items = JSON.parse(fs.readFileSync(file, 'utf8')).items;
  const r = { ...agreement(items), confused: worstPairs(items) };
  if (argv.includes('--json')) console.log(JSON.stringify(r, null, 2));
  else {
    const k = r.kappa === null ? 'n/a' : r.kappa.toFixed(2);
    console.log(`n=${r.n} agreement ${(r.observed * 100).toFixed(0)}% `
      + `kappa ${k}`);
    for (const f of r.flags) console.log(`FLAG: ${f}`);
    for (const [p, c] of r.confused) console.log(`confused: ${p} x${c}`);
  }
  return r.flags.length ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
