// LEDGER 4tf, 4tg, 4th: sources are filed by where they are, read at
// call time from a local clone, checked by commit and hash, and the
// names that never appear are stripped.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  fetchClone, materialProblems, materialsText, readSource, stripNames,
} from './lib/order-materials.mjs';
import { entryOf } from './lib/visual-flow-material.mjs';
import { sourceFacts, missingFacts } from './lib/read-back-facts.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mat-'));
const dir = path.join(root, 'prodrepo');
fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
fs.writeFileSync(path.join(dir, 'docs/p.html'), '<html><style>x</style>'
  + '<p>Renewals at 45 days. Built with Manar-One.</p></html>');
const git = (...a) => execFileSync('git', ['-C', dir, ...a],
  { encoding: 'utf8' });
git('init', '-q'); git('add', '.');
git('-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-qm', 'x');
process.env.MF_MATERIALS_ROOT = root;
const opts = { id: 'p1', repo: 'https://github.com/x/prodrepo',
  path: 'docs/p.html', scope: 'insurance-brokers', ledger: '4tf' };

test('an entry is read from the clone: commit and hash recorded', () => {
  const got = entryOf(opts);
  assert.ok(got.m, JSON.stringify(got));
  assert.match(got.m.sha256, /^[0-9a-f]{64}$/);
  assert.deepEqual(materialProblems(got.m), []);
});

test('a missing clone is made at its commit; a failure says why', () => {
  const asked = [];
  const at = fs.mkdtempSync(path.join(os.tmpdir(), 'fetch-'));
  const m = { repo: 'https://github.com/x/other', commit: 'abc1234' };
  assert.equal(fetchClone(m, (a) => asked.push(a), at),
    path.join(at, 'other'));
  assert.deepEqual(asked.map((a) => a.includes('clone') ? 'clone'
    : a.at(-1)), ['clone', 'abc1234']);
  assert.throws(() => fetchClone(m, () => { throw new Error('denied'); },
    at), /could not be cloned: denied/);
});

test('planted: bad entries are refused', () => {
  const m = entryOf(opts).m;
  assert.ok(materialProblems({ ...m, scope: 'nope' }).length > 0);
  assert.ok(materialProblems({ ...m, path: '../x' }).length > 0);
  assert.ok(materialProblems({ ...m, repo: 'http://evil' }).length > 0);
  assert.ok(materialProblems({ ...m, ledger: '' }).length > 0);
});

test('the door text carries the source, text only, names stripped', () => {
  const m = entryOf(opts).m;
  const t = materialsText({ materials: [m] });
  assert.match(t, /Renewals at 45 days/);
  assert.doesNotMatch(t, /Manar/i);
  assert.match(t, /\[name withheld\]/);
  assert.doesNotMatch(t, /<p>|style/);
  assert.equal(materialsText({}), '');
});

test('planted: a changed file or a moved clone is refused', () => {
  const m = entryOf(opts).m;
  fs.appendFileSync(path.join(dir, 'docs/p.html'), ' tampered');
  assert.throws(() => readSource(m), /does not match its hash/);
  git('checkout', '-q', '--', 'docs/p.html');
  fs.writeFileSync(path.join(dir, 'docs/q.txt'), 'q');
  git('add', '.');
  git('-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-qm', 'y');
  assert.throws(() => readSource(m), /not /);
});

test('stripNames takes every listed name out', () => {
  assert.equal(stripNames('a Manar One b', ['Manar One']),
    'a [name withheld] b');
});

test('a filed source adds the read-back fact; a page without it fails', () => {
  const need = sourceFacts([{ scope: 'insurance-brokers' },
    { scope: 'projects' }]);
  assert.equal(need.length, 2);
  const en = 'Insurance Brokers: Live; facts from the MubinFlow product '
    + 'repository.\nProjects: Live; facts from its '
    + 'product repository.';
  const ar = 'Insurance Brokers: متاح؛ من مستودع المنتج.\nProjects: '
    + 'متاح؛ من مستودع المنتج.';
  assert.deepEqual(missingFacts({ en, ar }, need, 0), []);
  const bad = missingFacts({ en: en.split('\n')[0], ar }, need, 0);
  assert.ok(bad.some((b) => /source-projects/.test(b)));
});
