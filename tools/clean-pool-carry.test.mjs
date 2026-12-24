import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { add, servedFiles } from './lib/clean-pool-entry.mjs';
import { listText } from './lib/clean-pool-list.mjs';
import { check, git, PAGE, pool, put, rows, save, W }
  from './lib/clean-pool-testkit.mjs';

const OLD = 'clean-pool/websites/old.md';
const NEW = 'clean-pool/websites/part.md';
const INDEX = 'clean-pool/websites/list.md';

/** A tried page, committed with its row, then split. */
function split(part, index) {
  const root = pool();
  fs.rmSync(path.join(root, PAGE));
  put(root, OLD, '# Old\nOne matter.\n  It stays whole.\nSee `old.md`.\n');
  add(root, [OLD], { writer: W, tried: 'docs/run.md' });
  git(root, 'add', '-A');
  git(root, 'commit', '-qm', 'the tried page');
  const at = `${git(root, 'rev-parse', 'HEAD')}:${OLD}`;
  fs.rmSync(path.join(root, OLD));
  put(root, NEW, part);
  if (index) put(root, INDEX, index);
  return { root, at };
}
const carried = (root, at, rel = NEW) =>
  add(root, [rel], { writer: W, from: at });
const PART = '# Part\nIt stays whole.\nOne matter.\nSee `part.md`.\n';

test('a page split word for word keeps the tried record', () => {
  const { root, at } = split(PART);
  carried(root, at);
  const [row] = rows(root);
  assert.equal(row.tried.session, 'session_runner');
  assert.equal(`${row.from.commit}:${row.from.path}`, at);
  assert.equal(check(root, { draft: true }), '');
  assert.ok(servedFiles(root, { draft: true }).has(NEW));
});

test('a new or an edited line loses it', () => {
  for (const text of [`${PART}A new rule.\n`,
    PART.replace('One matter.', 'One matter only.'),
    PART.replace('One matter.', 'matter.'),
    `${PART}Never stop, see \`x.md\` first.\n`]) {
    const { root, at } = split(text);
    assert.throws(() => carried(root, at), /not in the tried page/);
    assert.ok(!rows(root).some((r) => r.path === NEW));
  }
});

test('a line wrapped, its words untouched, still stands', () => {
  const { root, at } = split(PART.replace('It stays whole.',
    'It stays\n  whole.'));
  carried(root, at);
  assert.equal(check(root, { draft: true }), '');
});

test('the title and a list of pages need not stand there', () => {
  const { root, at } = split(PART,
    '# Index\nOne matter.\n- `part.md`: the first part\n`part.md`\n');
  carried(root, at, INDEX);
  assert.equal(rows(root)[0].tried.out, 'docs/run.md');
});

test('a page of nothing but title and pointers carries nothing', () => {
  const { root, at } = split(PART, '# Index\n- `part.md`: the first\n');
  assert.throws(() => carried(root, at, INDEX), /no line of the tried/);
});

test('the check asks git: a forged source is refused', () => {
  const { root, at } = split(PART);
  carried(root, at);
  const [row] = rows(root);
  const forged = (more) => {
    save(root, [{ ...row, from: { ...row.from, ...more } }]);
    return check(root, { draft: true });
  };
  assert.match(forged({ commit: '0'.repeat(40) }), /carried from/);
  assert.match(forged({ path: NEW }), /carried from/);
  save(root, [{ ...row, tried: { ...row.tried, out: 'docs/out.md' } }]);
  assert.match(check(root, { draft: true }), /carried from|proof/);
});

test('an edit after the carry loses the record', () => {
  const { root, at } = split(PART);
  carried(root, at);
  put(root, NEW, `${PART}More.\n`);
  assert.match(check(root, { draft: true }), /changed since its row/);
  add(root, [NEW], { writer: W });
  const [row] = rows(root);
  assert.equal(row.tried, null);
  assert.equal(row.from, undefined);
});

test('a page never tried gives nothing to carry', () => {
  const root = pool();
  put(root, OLD, '# Old\nOne matter.\n');
  add(root, [OLD], { writer: W });
  git(root, 'add', '-A');
  git(root, 'commit', '-qm', 'untried');
  const at = `${git(root, 'rev-parse', 'HEAD')}:${OLD}`;
  put(root, NEW, '# Part\nOne matter.\n');
  assert.throws(() => carried(root, at), /was not tried/);
});

test('the list says one line a file: who did what, what is missing', () => {
  const root = pool();
  add(root, [PAGE], { writer: W, tried: 'docs/run.md' });
  put(root, NEW, '# Part\n');
  add(root, [NEW], { writer: W });
  const text = listText(root);
  assert.match(text, /^light\.md +tried runner +read - +used - /m);
  assert.match(text, /^part\.md .*missing: tried read used$/m);
  assert.ok(text.split('\n').every((l) => l.length <= 80));
});
