#!/usr/bin/env node
// The layout fingerprint of the floor gate (LEDGER 4mt), by hand:
//   node tools/layout-fingerprint.mjs calibrate <folder of captures>
//     [--margin n] [--date YYYY-MM-DD]
//       reads each capture's manifest.json, prints the largest
//       similarity between two different floor sites and writes
//       org/floor-fingerprints.json and
//       org/layout-fingerprint-calibration.json (numbers, no pictures)
//   node tools/layout-fingerprint.mjs check <capture folder> [--top n]
//       ours against every floor site; exit code 3 when it goes back
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fingerprintOf } from './lib/layout-fingerprint.mjs';
import {
  CALIBRATION_FILE, MARGIN, PRINTS_FILE, calibrate, layoutCheck,
  loadFloor, printsJson,
} from './lib/reskin-check.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const manifestIn = (dir) => JSON.parse(fs.readFileSync(path.join(dir,
  'manifest.json'), 'utf8'));
const opt = (a, k, d) => (a.includes(k) ? a[a.indexOf(k) + 1] : d);

function calibrateCommand(dir, a) {
  const prints = {};
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name, 'manifest.json');
    if (!e.isDirectory() || !fs.existsSync(f)) continue;
    const m = manifestIn(path.join(dir, e.name));
    prints[m.url.replace(/\/$/, '')] = fingerprintOf(m);
  }
  const date = opt(a, '--date', new Date().toISOString().slice(0, 10));
  const c = calibrate(prints, Number(opt(a, '--margin', MARGIN)));
  fs.writeFileSync(path.join(root, PRINTS_FILE), printsJson(date, prints));
  fs.writeFileSync(path.join(root, CALIBRATION_FILE), `${JSON.stringify({
    date, siteCount: c.siteCount, pairs: c.pairs,
    largestSimilarity: c.max.similarity, largestPair: c.max.pair,
    margin: c.margin, threshold: c.threshold }, null, 2)}\n`);
  console.log(`calibrated on ${c.siteCount} sites (${c.pairs} pairs): `
    + `largest similarity ${c.max.similarity} (${c.max.pair.join(' and ')})`
    + `, margin ${c.margin}, threshold ${c.threshold}`);
}

function checkCommand(dir, a) {
  const r = layoutCheck(manifestIn(dir), loadFloor(root));
  const top = Number(opt(a, '--top', 5));
  console.log(`threshold ${r.threshold}; ${r.back ? 'BACK' : 'passes'}`);
  for (const n of r.nearest.slice(0, top)) {
    console.log(`  ${n.similarity.toFixed(4)} ${n.url} (${n.sections})`);
  }
  if (r.back) process.exitCode = 3;
}

const [cmd, dir, ...rest] = process.argv.slice(2);
if (cmd === 'calibrate' && dir) calibrateCommand(dir, rest);
else if (cmd === 'check' && dir) checkCommand(dir, rest);
else {
  console.error('usage: layout-fingerprint.mjs calibrate <folder> | '
    + 'check <capture folder>');
  process.exitCode = 2;
}
