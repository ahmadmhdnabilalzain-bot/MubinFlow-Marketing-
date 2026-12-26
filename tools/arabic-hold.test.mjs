// A line changed or added since its group's gate run is held in English
// by the tool, never by hand (4wa): what was judged stays Arabic, and
// the records are never touched.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { holdUnjudged } from './lib/arabic-hold.mjs';

const line = (k, ar, en) => ({ id: `client.g.${k}`, ar, en });
function store(records) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'hold-'));
  const put = (f, v) => fs.writeFileSync(path.join(d, f),
    `${JSON.stringify(v, null, 2)}\n`);
  fs.mkdirSync(path.join(d, 'records'));
  put('en.json', { g: { kept: 'Kept', changed: ['New ', 'words'],
    added: 'Added' }, other: { a: 'A' } });
  put('ar.json', { g: { kept: 'ك', changed: 'ج', added: 'ض' },
    other: { a: 'أ' } });
  put('held.json', { note: [], lines: {} });
  put('held-list.json', { keys: ['z.z'] });
  for (const [f, lines] of records) put(`records/${f}`, { lines });
  return d;
}
const get = (d, f) => JSON.parse(fs.readFileSync(path.join(d, f), 'utf8'));
const judged = [line('kept', 'ك', 'Kept'), line('changed', 'ج', 'Old'),
  line('gone', 'ح', 'Gone')];

test('holds what either record did not judge, and only that', () => {
  const d = store([['client_g.json', judged],
    ['client_g.tools.json', [...judged, line('added', 'ض', 'Added')]]]);
  const before = get(d, 'records/client_g.json');
  assert.deepEqual(holdUnjudged('g', d), ['changed', 'added']);
  assert.deepEqual(get(d, 'held.json').lines.g,
    { changed: ['New ', 'words'], added: ['Added'] });
  assert.deepEqual(get(d, 'en.json').g, { kept: 'Kept' });
  assert.deepEqual(get(d, 'ar.json').g, { kept: 'ك' });
  assert.deepEqual(get(d, 'ar.json').other, { a: 'أ' });
  assert.deepEqual(get(d, 'held-list.json').keys,
    ['g.added', 'g.changed', 'z.z']);
  assert.deepEqual(get(d, 'records/client_g.json'), before);
  assert.deepEqual(holdUnjudged('g', d), []);
});

test('holds nothing when a record is missing, and says so', () => {
  const d = store([['client_g.json', judged]]);
  assert.throws(() => holdUnjudged('g', d), /no record.*tools/);
  assert.equal(get(d, 'ar.json').g.added, 'ض');
});

test('works on a group that has its own file', () => {
  const d = store([['client_h.json', [line('x', 'س', 'X')]],
    ['client_h.tools.json', []]]);
  fs.mkdirSync(path.join(d, 'groups'));
  fs.writeFileSync(path.join(d, 'groups/h.json'),
    JSON.stringify({ en: { x: 'X' }, ar: { x: 'س' } }, null, 2));
  assert.deepEqual(holdUnjudged('h', d), ['x']);
  assert.deepEqual(get(d, 'groups/h.json'), { en: {}, ar: {} });
  assert.deepEqual(get(d, 'held.json').lines.h, { x: ['X'] });
});

// records wrap long ids and texts into pieces: the same line, joined
test('reads a record line split into pieces as the line it is', () => {
  const split = [{ id: ['client.g.', 'kept'], ar: ['ك'],
    en: ['Ke', 'pt'] }, line('changed', 'ج', 'New words'),
  line('added', 'ض', 'Added')];
  const d = store([['client_g.json', split],
    ['client_g.tools.json', split]]);
  assert.deepEqual(holdUnjudged('g', d), []);
});
