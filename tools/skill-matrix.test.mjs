import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const FIELDS = ['Mastery', 'Proof task', 'Measured by', 'Pass line',
  'State', 'Backed by'];
const STATES = ['built', 'partly built', 'not built'];
const DIR = 'docs/standards';
// Fixed counts for the first two files; the rest are found on disk.
const KNOWN = { web: ['W', 34], logo: ['L', 16] };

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

// ---- U03 (LEDGER 4by, 4en, 4eo, 4gt): gates on what a matrix may claim.
const ALL = matrixFiles().flatMap(([name, file]) => {
  const letter = letterOf(file);
  return letter ? parse(file, letter).map((r) => ({ name, file, ...r }))
    : [];
});
const DATED_RUN = /\blab\/[^\s,]*\d{4}-\d\d-\d\d/;
// Built rows backed by no dated run file when the gate was set
// (2026-12-17). The number may only fall; a new built row needs a run.
const BUILT_WITHOUT_RUN = 99;

/** Built rows whose Backed by names no dated run file under lab/. */
export function builtWithoutRun(rows) {
  return rows.filter((r) => r.f.State === 'built'
    && !DATED_RUN.test(r.f['Backed by']));
}

test('4gt: built rows without a dated run file never grow', () => {
  assert.ok(builtWithoutRun(ALL).length <= BUILT_WITHOUT_RUN,
    'a built row is backed by no dated run file under lab/');
});
// The rows themselves are pinned in org/built-without-run.json ("matrix
// name/row id"): a row may leave the list by gaining a dated run; none may
// join it, so trading one row for another is caught too.
const PINNED = JSON.parse(fs.readFileSync('org/built-without-run.json',
  'utf8')).rows;

test('4gt: no built row outside the pinned list lacks a dated run', () => {
  const now = builtWithoutRun(ALL).map((r) => `${r.name}/${r.id}`);
  assert.deepEqual(now.filter((x) => !PINNED.includes(x)), [],
    'a built row is backed by no dated run file under lab/');
  assert.ok(PINNED.length <= BUILT_WITHOUT_RUN);
});
test('4gt: a built row with no dated run is found', () => {
  const mk = (state, by) => ({ f: { State: state, 'Backed by': by } });
  const rows = [mk('built', 'a.ts'), mk('built', 'lab/x/run-2026-12-17.md'),
    mk('partly built', 'a.ts')];
  assert.equal(builtWithoutRun(rows).length, 1);
});

/** Matrix files that claim every row built with no owner stamp. */
export function unstampedBuilt(rows, text) {
  const all = rows.length > 0 && rows.every((r) => r.f.State === 'built');
  return all && !/^Owner saw the proof work: \d{4}-\d\d-\d\d$/m.test(text);
}

test('4en, 4eo: web and logo cannot be all built without the owner', () => {
  for (const name of ['web', 'logo']) {
    const rows = ALL.filter((r) => r.name === name);
    assert.ok(rows.length > 0);
    const text = fs.readFileSync(`${DIR}/skill-matrix-${name}.md`, 'utf8');
    assert.equal(unstampedBuilt(rows, text), false, name);
  }
  const built = [{ f: { State: 'built' } }];
  assert.equal(unstampedBuilt(built, 'x'), true);
  assert.equal(unstampedBuilt(built,
    'Owner saw the proof work: 2027-01-05'), false);
  assert.equal(unstampedBuilt([{ f: { State: 'not built' } }], 'x'), false);
});

test('4eo: the web matrix holds the Lovable, Figma and Wix rows', () => {
  const web = ALL.filter((r) => r.name === 'web');
  const title = (re) => web.filter((r) => re.test(r.title));
  assert.equal(title(/Figma/).length, 1);
  assert.equal(title(/Lovable/).length, 1);
  for (const t of ['Hosting', 'Client editing', 'Shop', 'Bookings',
    'Forms']) assert.equal(title(new RegExp(`^${t}$`)).length, 1, t);
  for (const r of web.filter((x) => /Lovable/.test(x.title))) {
    assert.match(r.f['Pass line'], /other|side/i, `${r.id} pass line`);
  }
});

test('4eo: websites only, no row is an app or a user database', () => {
  const web = ALL.filter((r) => r.name === 'web');
  for (const r of web) {
    assert.doesNotMatch(r.title, /\b(app|apps|accounts?|log-?ins?|users?)\b/i,
      `${r.id}: ${r.title}`);
  }
});

test('4by: every agent matrix has an eval folder to link rows to', () => {
  const dir = { web: 'web-developer', logo: 'logo-designer' };
  const names = [...new Set(ALL.map((r) => r.name))]
    .filter((n) => n !== 'app');
  for (const n of names) {
    const e = `evals/${dir[n] ?? n}`;
    assert.ok(fs.existsSync(e) && fs.readdirSync(e).length > 0,
      `${n} matrix: ${e} is missing or empty`);
  }
});

// ---- 4by: each row is linked to its eval, one by one. Rows that name
// no existing file under evals/ when the gate was set (2026-12-20); the
// number may only fall, and an eval path a row names must exist.
const EVAL_PATH = /\bevals\/[\w./-]*[\w-]/g;
const UNLINKED_ROWS = 543;

/** The evals/ paths a row names in any of its fields. */
export function evalPaths(row) {
  return Object.values(row.f).flatMap((v) => v.match(EVAL_PATH) ?? []);
}

/** Rows that name no eval path at all. */
export const unlinkedRows = (rows) => rows.filter(
  (r) => evalPaths(r).length === 0);

test('4by: rows with no eval link never grow, and links resolve', () => {
  const bad = ALL.flatMap((r) => evalPaths(r)
    .filter((p) => !fs.existsSync(p)).map((p) => `${r.id}: ${p}`));
  assert.deepEqual(bad, []);
  assert.ok(unlinkedRows(ALL).length <= UNLINKED_ROWS,
    `a row names no eval: ${unlinkedRows(ALL).length} > ${UNLINKED_ROWS}`);
});

test('4by: a row with no eval link is found', () => {
  const mk = (v) => ({ f: { 'Measured by': v } });
  assert.equal(unlinkedRows([mk('a panel'), mk('evals/x/rubric.md')])
    .length, 1);
  assert.deepEqual(evalPaths(mk('see `evals/web-developer/r.md`.')),
    ['evals/web-developer/r.md']);
});
