import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const FIELDS = ['Mastery', 'Proof task', 'Measured by', 'Pass line',
  'State', 'Backed by'];
const STATES = ['built', 'partly built', 'not built'];
const DIR = 'docs/standards';
// Fixed counts for the first two files; the rest are found on disk.
const KNOWN = { web: ['W', 24], logo: ['L', 11] };

export function matrixFiles() {
  return fs.readdirSync(DIR)
    .filter((f) => /^skill-matrix-[a-z0-9-]+\.md$/.test(f))
    .sort()
    .map((f) => [f.slice(13, -3), `${DIR}/${f}`]);
}

// The row id letters are those of the first row heading in the file.
export function letterOf(file) {
  const m = /^### ([A-Z]+)01\. /m.exec(fs.readFileSync(file, 'utf8'));
  return m ? m[1] : null;
}

export function parse(file, letter) {
  const rows = [];
  let row = null, key = null;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const h = new RegExp(`^### (${letter}\\d\\d)\\. (.+)$`).exec(line);
    if (h) { row = { id: h[1], title: h[2], f: {} }; rows.push(row); continue; }
    if (!row) continue;
    const m = /^- ([A-Za-z ]+): (.*)$/.exec(line);
    if (m) { key = m[1]; row.f[key] = m[2]; }
    else if (key && /^ {2}\S/.test(line)) row.f[key] += ' ' + line.trim();
    else key = null;
  }
  return rows;
}

for (const [name, file] of matrixFiles()) {
  const letter = letterOf(file) || '?';
  const known = KNOWN[name];
  const rows = letter === '?' ? [] : parse(file, letter);
  test(`${name} matrix: rows, ids in order`, () => {
    assert.notEqual(letter, '?', 'no row heading ending in 01');
    if (known) {
      assert.equal(letter, known[0]);
      assert.equal(rows.length, known[1]);
    }
    assert.ok(rows.length >= 5, 'fewer than five rows');
    rows.forEach((r, i) => assert.equal(
      r.id, `${letter}${String(i + 1).padStart(2, '0')}`));
  });
  test(`${name} matrix: every row has every field`, () => {
    for (const r of rows) for (const k of FIELDS) {
      assert.ok((r.f[k] || '').length > 0, `${r.id} lacks ${k}`);
    }
  });
  test(`${name} matrix: every row names a proof and a pass line`, () => {
    for (const r of rows) {
      assert.ok(r.f['Proof task'].length >= 30, `${r.id} proof too thin`);
      assert.ok(/\d|zero|every|all|no /i.test(r.f['Pass line']),
        `${r.id} pass line has no measurable test`);
      assert.ok(r.f['Pass line'].length >= 30, `${r.id} pass line thin`);
    }
  });
  test(`${name} matrix: state valid, backing files exist`, () => {
    for (const r of rows) {
      assert.ok(STATES.includes(r.f.State), `${r.id} state ${r.f.State}`);
      for (const p of r.f['Backed by'].split(',').map((s) => s.trim())) {
        assert.ok(fs.existsSync(p), `${r.id}: missing ${p}`);
      }
      if (r.f.State !== 'built') {
        assert.ok(r.f.Gap, `${r.id} is not built and names no gap`);
      }
    }
  });
  test(`${name} matrix: summary counts match the rows`, () => {
    const n = (s) => rows.filter((r) => r.f.State === s).length;
    const want = `Built: ${n('built')} row${n('built') === 1 ? '' : 's'}. `
      + `Partly built: ${n('partly built')}. Not built: `
      + `${n('not built')}. Rows: ${rows.length}.`;
    assert.ok(fs.readFileSync(file, 'utf8').includes(want), want);
  });
}
