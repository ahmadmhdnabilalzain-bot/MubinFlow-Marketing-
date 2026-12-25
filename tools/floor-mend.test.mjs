// The coded mend road of the floor guidelines: named changes with a
// settled answer are applied to study files and guidelines together,
// checked, restamped and recorded; anything else changes nothing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const FLOOR = 'skills/web-developer/library/floor';
const SETTLED = 'main content within 2.5 s';

function copy() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mend-'));
  fs.cpSync(FLOOR, path.join(root, FLOOR), { recursive: true });
  fs.cpSync('org/settled', path.join(root, 'org/settled'),
    { recursive: true });
  fs.cpSync('org/floor-guidelines.json',
    path.join(root, 'org/floor-guidelines.json'));
  return root;
}

const read = (root, f) => fs.readFileSync(path.join(root, f), 'utf8');
const twinOf = (root) => JSON.parse(read(root, 'org/floor-guidelines.json'));

function run(root, mends) {
  const file = path.join(root, 'mend.json');
  fs.writeFileSync(file, JSON.stringify(mends));
  try {
    return { ok: true, out: execFileSync(process.execPath, ['--import',
      'tsx', 'tools/floor-guidelines.mjs', '--mend', file, '--root', root],
    { encoding: 'utf8', stdio: 'pipe' }) };
  } catch (e) { return { ok: false, out: `${e.stdout}${e.stderr}` }; }
}

/** A study line of the copy and a guideline, with a word to change. */
function sample(root) {
  const study = `${FLOOR}/consumer.md`;
  const lines = read(root, study).split('\n');
  const at = lines.findIndex((l) => l.includes('first paint under'));
  const g = twinOf(root).general.find((x) => x.id === 'speed-lcp');
  assert.ok(at >= 0 && g);
  return { study, line: at + 1 };
}

const good = (s) => ({ settled: SETTLED,
  study: [{ file: s.study, line: s.line, old: 'first paint under',
    new: 'first paint within' }],
  guidelines: [{ id: 'speed-lcp', old: 'Largest paint',
    new: 'The largest paint' }] });

test('a mend changes both, restamps and keeps its record', () => {
  const root = copy();
  const before = twinOf(root).studyHash.join('');
  const had = (twinOf(root).mends ?? []).length;
  const s = sample(root);
  const r = run(root, good(s));
  assert.ok(r.ok, r.out);
  assert.match(read(root, s.study), /first paint within/);
  const twin = twinOf(root);
  assert.notEqual(twin.studyHash.join(''), before);
  assert.match(read(root, `${FLOOR}/guidelines-general.md`),
    /The largest paint/);
  const mend = twin.mends.at(-1);
  assert.equal(mend.settled.join(' '), SETTLED);
  assert.equal(mend.changes.length, 2);
  assert.equal(mend.changes[0].at, `${s.study}:${s.line}`);
  // restamped: a second mend finds the set current
  const again = run(root, { settled: SETTLED, guidelines: [{
    id: 'speed-lcp', old: 'The largest', new: 'Each largest' }] });
  assert.ok(again.ok, again.out);
  assert.equal(twinOf(root).mends.length, had + 2);
});

test('long text may be given as lines', () => {
  const root = copy();
  const r = run(root, { settled: ['main content', 'within 2.5 s'],
    guidelines: [{ id: 'speed-lcp', old: ['Largest', 'paint'],
      new: ['The largest', 'paint'] }] });
  assert.ok(r.ok, r.out);
  assert.match(read(root, `${FLOOR}/guidelines-general.md`),
    /The largest paint/);
});

const refused = (name, change, why) => test(`refused: ${name}`, () => {
  const root = copy();
  const s = sample(root);
  const was = [read(root, s.study), read(root, 'org/floor-guidelines.json')];
  const r = run(root, change(good(s), s, root));
  assert.equal(r.ok, false, r.out);
  assert.match(r.out, why);
  assert.deepEqual([read(root, s.study),
    read(root, 'org/floor-guidelines.json')], was);
});

refused('no settled answer', (m) => ({ ...m, settled: '' }),
  /no settled answer/);
refused('an answer that is not settled', (m) => ({ ...m,
  settled: 'the writer felt like it' }), /not in org\/settled/);
refused('old words not on the line', (m) => ({ ...m,
  study: [{ ...m.study[0], old: 'no such words' }] }), /not on line/);
refused('an unknown guideline', (m) => ({ ...m,
  guidelines: [{ id: 'nope', old: 'a', new: 'b' }] }), /no guideline nope/);
refused('a line over 80', (m) => ({ ...m, study: [{ ...m.study[0],
  new: 'x'.repeat(90) }] }), /80/);
refused('a file that is no study file', (m) => ({ ...m, study: [{
  file: 'org/settled/README.md', line: 1, old: 'a', new: 'b' }] }),
/not a floor study file/);

test('refused: a set already stale is never restamped', () => {
  const root = copy();
  const s = sample(root);
  fs.appendFileSync(path.join(root, s.study), '\nAn unrecorded edit.\n');
  const r = run(root, good(s));
  assert.equal(r.ok, false);
  assert.match(r.out, /stale/);
});

test('the filed set: no pass line is stricter than never slow', () => {
  const t = JSON.parse(fs.readFileSync('org/floor-guidelines.json', 'utf8'));
  const all = [...t.general, ...t.sectors.flatMap((s) => s.guidelines)];
  for (const g of all.filter((x) => /[Ll]argest paint/.test(
    x.sentence.join(' ')))) {
    assert.match(g.sentence.join(' '), /2\.5 s or less/, g.id);
  }
  assert.ok(t.mends.length >= 2);
});
