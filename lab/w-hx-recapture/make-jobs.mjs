#!/usr/bin/env node
// Jobs for recapture.mjs from a scan (tools/hx-blank.mjs scan --json):
// one job per page that has a blank or spinner picture in any part.
//   node make-jobs.mjs <scan.json> <jobs.json>
// A page held by two parts is one job; `parts` lists the folders.
// Sizes are read from the held pictures so the new ones match.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { refsDir } from '../../tools/lib/references.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '../..');
const sizeOf = (f, dflt) => {
  if (!fs.existsSync(f)) return dflt;
  const b = fs.readFileSync(f).subarray(16, 24);
  return [b.readUInt32BE(0), b.readUInt32BE(4)];
};

const urls = new Map();
for (const part of ['d', 'd2', 'd3']) {
  const rows = JSON.parse(fs.readFileSync(path.join(ROOT,
    `org/horizonx-catalogue/${part}.json`), 'utf8'));
  for (const r of rows) {
    if (r.capture?.dir) urls.set(r.capture.dir, r.url);
  }
}
const scan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const jobs = new Map();
const derived = new Set();
for (const r of scan.filter((x) => x.verdict !== 'drawn')) {
  const dir = `lab/w-hx-${r.part}/shots/${r.family}/${r.slug}`;
  const url = urls.get(dir)
    ?? `https://horizonx.so/${r.family}/${r.slug}`;
  if (!urls.has(dir)) derived.add(dir);
  const key = `${r.family}/${r.slug}`;
  const j = jobs.get(url) ?? { url, key, parts: [] };
  const held = path.join(refsDir(), dir);
  j.desktop ??= sizeOf(path.join(held, 'desktop.png'), [1100, 700]);
  j.phone ??= sizeOf(path.join(held, 'phone.png'), [390, 844])[0] / 390;
  if (!j.parts.includes(r.part)) j.parts.push(r.part);
  jobs.set(url, j);
}
fs.writeFileSync(process.argv[3], `${JSON.stringify([...jobs.values()])}\n`);
console.log(`${derived.size} addresses not in a catalogue row, built `
  + 'from family and slug');
console.log(`${jobs.size} pages from ${scan.filter((x) => x.verdict
  !== 'drawn').length} pictures`);
