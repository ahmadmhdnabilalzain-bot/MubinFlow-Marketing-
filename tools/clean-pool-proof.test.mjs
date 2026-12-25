import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { add, servedFiles } from './lib/clean-pool-entry.mjs';
import { claimProblems } from './lib/clean-pool-pages.mjs';
import { CASE, check, enter, git, PAGE, pool, put, R, rows, save, W }
  from './lib/clean-pool-testkit.mjs';

test('draft serves a tried file or a read case, nothing less', () => {
  const root = pool();
  put(root, CASE, '# Zentry\n');
  put(root, 'clean-pool/websites/bare.md', '# Bare\n');
  put(root, 'clean-pool/websites/seen.md', '# Seen\n');
  add(root, [PAGE], { writer: W, tried: 'docs/run.md' });
  add(root, [CASE, 'clean-pool/websites/seen.md'], { writer: W, read: R });
  add(root, ['clean-pool/websites/bare.md'], { writer: W });
  assert.deepEqual([...servedFiles(root, { draft: true })], [CASE, PAGE]);
  assert.equal(servedFiles(root).size, 0);
});
test('add names the session and the commit of each proof', () => {
  const root = pool();
  enter(root);
  const [{ tried, used }] = rows(root);
  assert.equal(tried.session, 'session_runner');
  assert.match(used.commit, /^[0-9a-f]{40}$/);
});
test('a proof must be committed, by a session git can name', () => {
  const root = pool();
  put(root, 'docs/new.md', 'a run nobody committed\n');
  assert.throws(() => enter(root, PAGE, { tried: 'docs/new.md' }),
    /tried proof names no commit/);
  git(root, 'add', 'docs/new.md');
  git(root, 'commit', '-qm', 'no trailer');
  assert.throws(() => enter(root, PAGE, { tried: 'docs/new.md' }),
    /tried proof names no session/);
});
test('a made-up session or commit is refused', () => {
  const root = pool();
  enter(root);
  const [row] = rows(root);
  const forged = (more) => {
    save(root, [{ ...row, tried: { ...row.tried, ...more } }]);
    return check(root);
  };
  assert.match(forged({ session: 'session_other' }), /was not made by/);
  assert.match(forged({ commit: '0'.repeat(40) }), /not in this history/);
  assert.match(forged({ commit: git(root, 'rev-parse', 'HEAD~1'),
    out: 'docs/out.md' }), /does not stand in/);
});
test('a proof rewritten since its commit is refused', () => {
  const root = pool();
  enter(root);
  put(root, 'docs/run.md', 'the run of light, improved\n');
  assert.match(check(root), /does not stand in the commit/);
});
test('fetched picture sheets are not files of the pool', () => {
  const root = pool();
  enter(root);
  put(root, 'clean-pool/websites/pictures/zentry/1.webp', 'a picture');
  assert.equal(check(root), '');
});
/** The pool as the running app has it: no .git, no proof files. */
function deployed() {
  const root = pool();
  put(root, CASE, '# Zentry\n');
  enter(root);
  enter(root, CASE);
  fs.rmSync(path.join(root, '.git'), { recursive: true });
  fs.rmSync(path.join(root, 'docs'), { recursive: true });
  return root;
}
test('serving needs no git: the hash alone decides', () => {
  const root = deployed();
  assert.deepEqual([...servedFiles(root)], [CASE, PAGE]);
  put(root, PAGE, '# Light\nChanged.\n');
  assert.deepEqual([...servedFiles(root)], [CASE]);
});
test('outside a repository the check stops loudly', () => {
  const root = pool();
  enter(root);
  fs.rmSync(path.join(root, '.git'), { recursive: true });
  assert.throws(() => check(root), /git/);
});
test('a page beside the fetched pictures is a file of the pool', () => {
  const root = pool();
  enter(root);
  put(root, 'clean-pool/websites/pictures/prompts.md', '# Prompts\n');
  put(root, 'clean-pool/websites/pictures/zentry/notes.md', 'fetched\n');
  assert.equal(check(root),
    'clean-pool/websites/pictures/prompts.md: no row');
});
test('a CSS snippet of several declarations is not a setting', () => {
  const root = pool();
  put(root, 'clean-pool/a.md', '`position:sticky; top:0`\n');
  put(root, 'clean-pool/b.md', '`position:relative;overflow:hidden`\n');
  assert.deepEqual(claimProblems(root,
    ['clean-pool/a.md', 'clean-pool/b.md']), []);
});
test('adding again keeps earlier writers and drops only what is stale', () => {
  const root = pool();
  enter(root);
  add(root, [PAGE], { writer: 'session_second' });
  assert.deepEqual(rows(root)[0].writer, [W, 'session_second']);
  assert.equal(rows(root)[0].tried.out, 'docs/run.md', 'same text, kept');
  put(root, PAGE, '# Light\nSee `x.md`.\nSoft light.\n');
  add(root, [PAGE], { writer: 'session_third' });
  const [row] = rows(root);
  assert.deepEqual(row.writer, [W, 'session_second', 'session_third']);
  assert.deepEqual([row.tried, row.used, row.read], [null, null, null]);
  assert.throws(() => add(root, [PAGE], { read: W }), /own reader/);
});
