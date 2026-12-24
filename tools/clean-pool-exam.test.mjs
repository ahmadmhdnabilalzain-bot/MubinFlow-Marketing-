import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { bToC, EXAM, loadPieces, mark, masterAllow, namedIn, notOurs,
  runCode, totals } from './clean-pool-exam.mjs';
import { neutral, readRest, WIDTHS } from './clean-pool-exam-rest.mjs';
import { runEye, viewsOf } from './clean-pool-exam-eye.mjs';

const pieces = loadPieces();
const piece = (id) => pieces.find((p) => p.id === id);

test('every piece has a known group, a source and real C ids', () => {
  assert.equal(pieces.length, 47);
  assert.equal(new Set(pieces.map((p) => p.id)).size, pieces.length);
  for (const p of pieces) {
    assert.ok(p.source, p.id);
    for (const id of [...Object.keys(p.expect), ...(p.doubt ?? [])]) {
      assert.match(id, /^C([1-9]|[1-9]\d|1[0-2]\d|13[01])$/, `${p.id} ${id}`);
    }
    const both = (p.doubt ?? []).filter((id) => id in p.expect);
    assert.deepEqual(both, [], `${p.id}: counted and doubtful`);
  }
});

test('masters must pass; every other bad piece must stop', () => {
  for (const p of pieces) {
    const pass = p.group === 'masters' || /^(g\d|t1|n1|c1)/.test(p.id);
    assert.equal(Object.keys(p.expect).length === 0 && !p.stop, pass, p.id);
  }
});

test('every page piece is on disk', () => {
  const pages = pieces.filter((p) => p.source.startsWith('page '));
  assert.equal(pages.length, 16);
  for (const p of pages) {
    assert.ok(fs.existsSync(path.join(EXAM, p.source.slice(5))), p.source);
  }
});

test('caught, missed, eye only, passed and wrongly stopped', () => {
  const tags = { C14: 'eye', C15: 'eye', C21: 'code' };
  assert.equal(mark(piece('h1'), ['C21']).verdict, 'caught');
  assert.equal(mark(piece('h1'), []).verdict, 'missed');
  assert.equal(mark(piece('h5'), [], { tags }).verdict, 'eye only');
  assert.equal(mark(piece('g01'), ['C7']).verdict, 'passed');
  const bad = mark(piece('g01'), ['C10', 'C10']);
  assert.deepEqual([bad.verdict, bad.wrong], ['wrongly stopped', ['C10']]);
  assert.equal(totals([bad]).wrongLines, 1);
  const either = mark(piece('z1'), ['C108']);
  assert.deepEqual([either.verdict, either.missed], ['caught', []]);
  const bare = { id: 'r', expect: {}, stop: true };
  assert.equal(mark(bare, ['C1']).verdict, 'caught');
  assert.equal(mark(bare, []).verdict, 'missed');
});

test('a master is allowed only what its case page refuses', () => {
  const map = bToC([{ id: 'C21', text: 'x [code] (B11)' },
    { id: 'C10', text: 'x [code] (B3)' }]);
  const md = '# x\n\nTake:\n- y (B3)\n\nNot ours:\n- faint text (B11).\n';
  assert.deepEqual(notOurs(md), ['B11']);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'exam-'));
  fs.writeFileSync(path.join(dir, 'seed.md'), md);
  const allow = masterAllow({ case: 'seed' }, dir, map);
  fs.rmSync(dir, { recursive: true, force: true });
  const m = { id: 'm01', expect: {} };
  assert.equal(mark(m, ['C21'], { allow }).verdict, 'passed');
  assert.equal(mark(m, ['C10'], { allow }).verdict, 'wrongly stopped');
});

test('the block is given the pages and its words are read', async () => {
  assert.deepEqual(namedIn(['cheap look C2 at 1440 px: a; instead b',
    'cheap look C2 at 390 px: a; instead b']), ['C2']);
  const seen = [];
  const look = async (f) => {
    seen.push(path.basename(f));
    return f.endsWith('hard-1.html')
      ? ['cheap look C21 at 390 px: p; instead q'] : [];
  };
  const marks = await runCode(pieces, look, {});
  assert.equal(seen.length, 16);
  assert.equal(marks.find((m) => m.id === 'h1').verdict, 'caught');
  assert.equal(marks.find((m) => m.id === 'g01').verdict, 'passed');
});

test('eye run: views from the path, answers kept and not asked twice',
  async () => {
    assert.deepEqual(viewsOf('a:x/home-ar-390.jpg'),
      ['desktop', 'phone', 'arabic']);
    assert.deepEqual(viewsOf('a:x/en-light-1440.webp'), ['desktop']);
    const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'eye-')),
      'named.json');
    let asked = 0;
    const review = async () => {
      asked += 1;
      return { lines: {}, broken: [{ id: 'C10' }], calls: 1, costUsd: 0 };
    };
    await runEye([{ id: 'x' }], review, out, async () => []);
    await runEye([{ id: 'x' }], review, out, async () => []);
    assert.equal(asked, 1);
    assert.deepEqual(JSON.parse(fs.readFileSync(out, 'utf8')),
      { x: ['C10'] });
  });

test('rest list: every rejected piece is there, under a mute name', () => {
  const rest = readRest();
  const merged = { r03: 'r01', r06: 'r05', r09: 'r08' };
  for (const p of loadPieces().filter((x) => x.stop)) {
    assert.ok(rest[merged[p.id] ?? p.id], p.id);
  }
  for (const [id, views] of Object.entries(rest)) {
    assert.ok(!neutral(id).includes(id), id);
    for (const [view, shots] of Object.entries(views)) {
      assert.ok(WIDTHS[view] && shots.length <= 4, `${id} ${view}`);
    }
  }
});
