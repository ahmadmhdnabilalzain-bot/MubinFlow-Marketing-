import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { countLines, sha12, namesFile } from './line-audit.mjs';

const TOOL = fileURLToPath(new URL('./line-audit.mjs', import.meta.url));
const UNITS = 'docs/briefs/attachments/line-audit';
const FILES = { 'a.md': 'one\ntwo\n', 'docs/b.md': 'x\ny\nz',
  'evals/q.md': 'q\n' };

const put = (root, rel, text) => {
  fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
  fs.writeFileSync(path.join(root, rel), text);
};
const git = (root, ...a) => execFileSync('git', ['-C', root,
  '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { stdio: 'pipe' });
const commit = (root) => {
  git(root, 'add', '-A');
  git(root, 'commit', '-qm', 'c');
};

// A small repository: two pool files and one exam, all in unit 1.
function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const [p, text] of Object.entries(FILES)) put(root, p, text);
  put(root, 'org/knowledge-pool.json', JSON.stringify({ tree: {
    'a.md': ['A'], docs: { 'b.md': ['B'] } } }));
  put(root, `${UNITS}/1.txt`, `${Object.keys(FILES).join('\n')}\n`);
  git(root, 'init', '-q');
  commit(root);
  return root;
}

const row = (p, over = {}) => {
  const r = { path: p, lines: countLines(Buffer.from(FILES[p] ?? '')),
    read: sha12(Buffer.from(FILES[p] ?? '')), after: '-', faults: 0,
    does: `tells the agent what ${p} holds`, ...over };
  return [r.path, r.lines, r.read, r.after, r.faults, r.does].join('\t');
};
const good = () => Object.keys(FILES).map((p) => row(p));
const rows = (root, list, faults) => {
  put(root, 'rows/1.tsv', `${list.join('\n')}\n`);
  if (faults) put(root, 'rows/1-faults.md', faults);
};
const run = (root, ...a) => spawnSync(process.execPath, [TOOL, ...a,
  '--root', root, '--rows', path.join(root, 'rows')], { encoding: 'utf8' });
const refused = (root, pattern) => {
  const r = run(root, 'check', '1');
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stderr, pattern);
};

test('line count: newlines, plus one for an unended last line', () => {
  const n = (s) => countLines(Buffer.from(s));
  assert.deepEqual([n(''), n('a'), n('a\n'), n('a\nb'), n('\n\n')],
    [0, 1, 1, 2, 2]);
});

test('a fault line must name the whole path', () => {
  assert.ok(namesFile('- `docs/b.md`:3 wrong', 'docs/b.md'));
  assert.ok(namesFile('docs/b.md, line 3.', 'docs/b.md'));
  assert.ok(!namesFile('docs/b.md line 3', 'b.md'));
  assert.ok(!namesFile('a.md.bak line 3', 'a.md'));
});

test('unit prints its files; an unknown unit fails', (t) => {
  const root = fixture(t);
  assert.equal(run(root, 'unit', '1').stdout,
    `${Object.keys(FILES).join('\n')}\n`);
  const bad = run(root, 'unit', '9');
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /no unit 9/);
});

test('correct rows pass check and status', (t) => {
  const root = fixture(t);
  rows(root, good());
  const c = run(root, 'check', '1');
  assert.equal(c.status, 0, c.stderr);
  const s = run(root, 'status', '--json');
  assert.equal(s.status, 0, s.stdout);
  const data = JSON.parse(s.stdout);
  assert.equal(data.done, true);
  assert.deepEqual([data.read.files, data.read.lines], [3, 6]);
});

const BROKEN = [
  ['a unit file without a row', (g) => g.slice(1), /a\.md: no row/],
  ['a row not in the unit', (g) => [...g, row('z.md')],
    /z\.md: not in unit 1/],
  ['wrong line count', (g) => [row('a.md', { lines: 1 }), ...g.slice(1)],
    /a\.md: 1 lines read, that version has 2/],
  ['unknown hash', (g) => [row('a.md', { read: '0'.repeat(12) }),
    ...g.slice(1)], /a\.md: hash 000000000000 matches no version/],
  ['unknown hash after mends', (g) => [row('a.md',
    { after: 'f'.repeat(12) }), ...g.slice(1)], /matches no version/],
  ['empty last column', (g) => [row('a.md', { does: ' ' }),
    ...g.slice(1)], /a\.md: empty last column/],
  ['repeated last column', (g) => [row('a.md', { does: 'Same.' }),
    row('docs/b.md', { does: 'same' }), g[2]],
    /docs\/b\.md: same last column as a\.md/],
  ['two rows for one file', (g) => [...g, g[0]], /a\.md: second row/],
  ['not read', (g) => [row('a.md', { lines: 0, read: '-',
    does: 'too long to open' }), ...g.slice(1)], /a\.md: not read/],
  ['too few columns', (g) => ['a.md\t2', ...g.slice(1)],
    /1\.tsv:1: malformed: 2 columns/],
  ['a bad number', (g) => [row('a.md', { lines: 'two' }), ...g.slice(1)],
    /malformed: lines read/],
  ['a bad hash', (g) => [row('a.md', { read: 'abc' }), ...g.slice(1)],
    /malformed: hash/],
  ['a blank line', (g) => [...g, ''], /malformed: 1 columns/],
  ['faults without a faults line', (g) => [row('a.md', { faults: 1 }),
    ...g.slice(1)], /a\.md: 1 faults, none named in 1-faults\.md/],
];
for (const [name, broke, pattern] of BROKEN) {
  test(`refuses ${name}`, (t) => {
    const root = fixture(t);
    rows(root, broke(good()));
    refused(root, pattern);
  });
}

test('a named fault passes', (t) => {
  const root = fixture(t);
  rows(root, [row('a.md', { faults: 1 }), ...good().slice(1)],
    '- a.md line 1: said one, must say two\n');
  assert.equal(run(root, 'check', '1').status, 0);
});

test('a version is found in history, and status says changed', (t) => {
  const root = fixture(t);
  rows(root, good());
  put(root, 'a.md', 'one\ntwo\nthree\n');
  commit(root);
  assert.equal(run(root, 'check', '1').status, 0);
  const s = run(root, 'status', '--json');
  assert.equal(s.status, 1);
  const data = JSON.parse(s.stdout);
  assert.deepEqual(data.changed.paths, ['a.md']);
  assert.equal(data.done, false);
});

test('a mended file with its after hash counts as read', (t) => {
  const root = fixture(t);
  const after = sha12(Buffer.from('one\n2\n'));
  put(root, 'a.md', 'one\n2\n');
  rows(root, [row('a.md', { after }), ...good().slice(1)]);
  const s = run(root, 'status');
  assert.equal(s.status, 0, s.stdout + s.stderr);
});

test('status names unread files and files in no unit', (t) => {
  const root = fixture(t);
  put(root, 'new.md', 'n\n');
  put(root, 'org/knowledge-pool.json', JSON.stringify({ tree: {
    'a.md': ['A'], 'new.md': ['N'] } }));
  const data = JSON.parse(run(root, 'status', '--json').stdout);
  assert.deepEqual(data.unassigned.paths, ['new.md']);
  assert.equal(data.notRead.files, 3);
  const text = run(root, 'status');
  assert.equal(text.status, 1);
  assert.match(text.stdout, /not in any unit: 1 files, 1 lines/);
  assert.match(text.stdout, /audit NOT done/);
});

test('a repeated sentence is caught across units', (t) => {
  const root = fixture(t);
  put(root, `${UNITS}/1.txt`, 'a.md\n');
  put(root, `${UNITS}/2.txt`, 'docs/b.md\nevals/q.md\n');
  put(root, 'rows/1.tsv', `${row('a.md', { does: 'one thing' })}\n`);
  put(root, 'rows/2.tsv', `${row('docs/b.md', { does: 'one thing' })}\n`
    + `${row('evals/q.md')}\n`);
  refused(root, /same last column/);
});

test('a stray rows file and a bad command fail', (t) => {
  const root = fixture(t);
  rows(root, good());
  put(root, 'rows/7.tsv', `${row('a.md')}\n`);
  const s = run(root, 'status');
  assert.equal(s.status, 1);
  assert.match(s.stdout, /7\.tsv: no unit 7/);
  assert.equal(run(root, 'wat').status, 2);
  assert.equal(run(root, 'check', '--bogus').status, 2);
});
