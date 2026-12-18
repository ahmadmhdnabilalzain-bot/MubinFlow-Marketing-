#!/usr/bin/env node
// Plants each fault in the real catalogue, runs the catalogue test, and
// writes what happened to lab/w-hx-c/planted-faults.txt: the test must
// fail with the named message, and pass again once the fault is removed.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const FILE = 'org/horizonx-catalogue/c.json';
const MAP = 'org/horizonx-catalogue/sitemap.json';
const orig = fs.readFileSync(FILE, 'utf8');
const origMap = fs.readFileSync(MAP, 'utf8');
const run = () => spawnSync('node', ['--test', 'tools/horizonx-catalogue.test.mjs'],
  { encoding: 'utf8' });
const flat = (x) => [].concat(x).join('');
const log = [];
const note = (s) => { log.push(s); console.log(s); };

const faults = [
  ['a page row removed (URL in the site map has no row)', /no row for/,
    (rows) => rows.splice(rows.findIndex((r) => r.family !== 'claim'), 1)],
  ['a row with neither ours nor gap', /neither ours nor gap/,
    (rows) => { const r = rows.find((x) => x.ours && x.gap); delete r.ours; delete r.gap; }],
  ['a gap without a unit', /gap needs reason and unit/,
    (rows) => { const r = rows.find((x) => x.gap && !x.ours); r.gap.unit = ''; }],
  ['a held file that does not exist', /no file packages\/nope/,
    (rows) => { rows.find((x) => x.ours).ours = ['packages/nope/none.ts']; }],
  ['a family outside the list', /family banana/,
    (rows) => { rows.find((x) => x.family === 'tool-editor').family = 'banana'; }],
  ['a capture not held by hash', /not in shots.sha256/,
    (rows) => { rows.find((x) => x.capture?.desktop).capture.desktop = 'lab/w-hx-c/shots/none.jpg'; }],
  ['a claim without quoted words', /claim without quoted words/,
    (rows) => { rows.find((x) => x.family === 'claim').quote = ''; }],
];
let fail = 0;
for (const [name, re, mutate] of faults) {
  const rows = JSON.parse(orig);
  mutate(rows);
  fs.writeFileSync(FILE, `${JSON.stringify(rows, null, 1)}\n`);
  const bad = run();
  const hit = bad.status !== 0 && re.test(bad.stdout + bad.stderr);
  fs.writeFileSync(FILE, orig);
  const good = run();
  const ok = hit && good.status === 0;
  if (!ok) fail += 1;
  note(`${ok ? 'OK ' : 'BAD'} planted: ${name}\n    broken: exit ${bad.status}, `
    + `message ${hit ? 'matched' : 'NOT matched'}; removed: exit ${good.status}`);
}
// A URL in the site map with no row, planted in the snapshot.
const m = JSON.parse(origMap);
m.families.cursors.push('/cursors-no-row-planted');
fs.writeFileSync(MAP, `${JSON.stringify(m, null, 1)}\n`);
const bad = run();
fs.writeFileSync(MAP, origMap);
const good = run();
const ok = bad.status !== 0 && /cursors-no-row-planted/.test(bad.stdout)
  && good.status === 0;
if (!ok) fail += 1;
note(`${ok ? 'OK ' : 'BAD'} planted: a site-map URL with no row\n    broken: `
  + `exit ${bad.status}; removed: exit ${good.status}`);
// Faults in the real part a and part b files (read through the converter).
const other = [
  ['a', 'a sound row of part a with neither ours nor lacks',
    /neither ours nor gap/,
    (r) => { const x = r.find((y) => y.family === 'sound');
      delete x.ours; delete x.lacks; }],
  ['b', 'a row of part b with a gap without a unit',
    /gap needs reason and unit/, (r) => { r[2].gap.unit = ''; }],
];
for (const [part, name, re, mutate] of other) {
  const f = `org/horizonx-catalogue/${part}.json`;
  const o = fs.readFileSync(f, 'utf8');
  const rows = JSON.parse(o);
  mutate(rows);
  fs.writeFileSync(f, `${JSON.stringify(rows, null, 1)}\n`);
  const bad = run();
  fs.writeFileSync(f, o);
  const good = run();
  const ok = bad.status !== 0 && re.test(bad.stdout) && good.status === 0;
  if (!ok) fail += 1;
  note(`${ok ? 'OK ' : 'BAD'} planted: ${name}\n    broken: exit `
    + `${bad.status}; removed: exit ${good.status}`);
}
fs.writeFileSync('lab/w-hx-c/planted-faults.txt', `${log.join('\n')}\n`);
process.exit(fail ? 1 : 0);
