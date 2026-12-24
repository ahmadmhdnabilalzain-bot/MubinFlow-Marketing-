import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { add, faults, readRows, servedFiles, status }
  from './lib/clean-pool-entry.mjs';

const PAGE = 'clean-pool/websites/light.md';
const CASE = 'clean-pool/websites/cases/zentry.md';
const W = 'session_writer';
const R = 'session_reader';
const quiet = () => [];

function put(root, rel, text) {
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}

function pool() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'entry-'));
  put(root, PAGE, '# Light\nSoft light.\n');
  put(root, 'docs/run.md', 'the run of light\n');
  put(root, 'docs/out.md', 'the job used light and zentry\n');
  return root;
}

const full = { writer: W, tried: 'docs/run.md', used: 'docs/out.md',
  looker: 'lead', read: R, mended: 'nothing' };
const enter = (root, rel = PAGE, more = {}) =>
  add(root, [rel], { ...full, ...more });
const check = (root, more = {}) =>
  faults(root, { finder: quiet, ...more }).join('\n');
const rows = (root) => readRows(root);
const save = (root, list) => put(root, 'clean-pool/entries.json',
  JSON.stringify({ rows: list }));

test('a full row passes and the file is served', () => {
  const root = pool();
  enter(root);
  assert.equal(check(root), '');
  assert.deepEqual([...servedFiles(root)], [PAGE]);
});
test('a file with no row fails and is not served', () => {
  const root = pool();
  assert.match(check(root), /light\.md: no row/);
  assert.match(check(root, { draft: true }), /no row/);
  assert.equal(servedFiles(root).size, 0);
});
test('a file changed since its row fails and is not served', () => {
  const root = pool();
  enter(root);
  put(root, PAGE, '# Light\nHard light.\n');
  assert.match(check(root), /changed since its row/);
  assert.equal(servedFiles(root).size, 0);
});
test('a row whose file is gone fails', () => {
  const root = pool();
  enter(root);
  fs.rmSync(path.join(root, PAGE));
  assert.match(check(root), /light\.md: a row for no file/);
});
test('a second row for one path fails', () => {
  const root = pool();
  enter(root);
  save(root, [...rows(root), ...rows(root)]);
  assert.match(check(root), /two rows/);
});
test('a proof that is missing, empty or in the pool fails', () => {
  const root = pool();
  enter(root);
  put(root, 'docs/run.md', '  \n');
  assert.match(check(root), /tried proof is empty/);
  assert.equal(servedFiles(root).size, 0);
  fs.rmSync(path.join(root, 'docs/out.md'));
  assert.match(check(root), /used proof cannot be opened/);
  const list = rows(root);
  list[0].tried = PAGE;
  save(root, list);
  assert.match(check(root), /tried proof is inside the pool/);
  list[0].tried = '../x.md';
  save(root, list);
  assert.match(check(root), /tried proof is outside the repository/);
});
test('add refuses a proof it cannot open and writes nothing', () => {
  const root = pool();
  assert.throws(() => enter(root, PAGE, { tried: 'docs/none.md' }),
    /tried proof cannot be opened/);
  put(root, 'docs/empty.md', '');
  assert.throws(() => enter(root, PAGE, { used: 'docs/empty.md' }),
    /used proof is empty/);
  assert.equal(rows(root).length, 0);
});
test('the reader may not be a writer', () => {
  const root = pool();
  assert.throws(() => enter(root, PAGE, { read: W }), /own reader/);
  assert.throws(() => enter(root, PAGE, { writer: `${R},${W}` }),
    /own reader/);
  enter(root);
  const list = rows(root);
  list[0].read.session = W;
  save(root, list);
  assert.match(check(root), /own reader/);
  assert.equal(servedFiles(root).size, 0);
  list[0].writer = [];
  save(root, list);
  assert.match(check(root), /no writer named/);
});
test('a used proof must name the file, and say who looked', () => {
  const root = pool();
  put(root, 'docs/other.md', 'made something else\n');
  assert.throws(() => enter(root, PAGE, { used: 'docs/other.md' }),
    /does not name light/);
  assert.throws(() => enter(root, PAGE, { looker: '' }), /who looked/);
});
test('a copied row does not serve another file', () => {
  const root = pool();
  enter(root);
  put(root, CASE, '# Zentry\nA case.\n');
  const [row] = rows(root);
  save(root, [row, { ...row, path: CASE }]);
  assert.match(check(root), /zentry\.md: changed since its row/);
  assert.ok(!servedFiles(root).has(CASE));
});
test('a changed file is not renewed with the old proof', () => {
  const root = pool();
  enter(root);
  put(root, PAGE, '# Light\nHard light.\n');
  assert.throws(() => add(root, [PAGE], {}), /writer/);
  assert.throws(() => enter(root), /tried proof is for older/);
  put(root, 'docs/run.md', 'a new run of light\n');
  assert.throws(() => enter(root), /used proof is for older/);
  add(root, [PAGE], { writer: W });
  assert.equal(rows(root)[0].tried, '');
  put(root, 'docs/run.md', 'the run of light\n');
  assert.throws(() => enter(root), /tried proof is for older/);
});
test('add carries a row to a new path when content is unchanged', () => {
  const root = pool();
  enter(root);
  const next = 'clean-pool/websites/3d/light.md';
  put(root, next, fs.readFileSync(path.join(root, PAGE), 'utf8'));
  fs.rmSync(path.join(root, PAGE));
  add(root, [], {});
  assert.equal(check(root), '');
  assert.deepEqual([...servedFiles(root)], [next]);
});
test('a renamed row keeps its used proof by its old name', () => {
  const root = pool();
  enter(root);
  const next = 'clean-pool/websites/3d/sun.md';
  fs.mkdirSync(path.join(root, 'clean-pool/websites/3d'));
  fs.renameSync(path.join(root, PAGE), path.join(root, next));
  add(root, [], {});
  assert.equal(check(root), '');
});
test('a copy of a file gets no row from the original', () => {
  const root = pool();
  enter(root);
  const copy = 'clean-pool/websites/copy.md';
  fs.copyFileSync(path.join(root, PAGE), path.join(root, copy));
  add(root, [], {});
  assert.match(check(root), /copy\.md: no row/);
});
test('a long page fails, a long case does not, a long line does', () => {
  const root = pool();
  put(root, PAGE, `# Light\n${'x\n'.repeat(150)}`);
  put(root, CASE, `# Zentry\n${'x\n'.repeat(200)}`);
  add(root, [PAGE, CASE], { writer: W });
  const found = check(root, { draft: true });
  assert.match(found, /light\.md: 151 lines/);
  assert.doesNotMatch(found, /zentry\.md: \d+ lines/);
  put(root, CASE, `# Zentry\n${'y'.repeat(81)}\n`);
  assert.match(check(root), /zentry\.md:2: line over 80/);
});
test("the finder's own check failing fails the pool", () => {
  const root = pool();
  enter(root);
  assert.match(check(root, { finder: () => ['finder: no case "q"'] }),
    /no case "q"/);
  const boom = () => { throw new Error('no cases to check'); };
  assert.match(check(root, { finder: boom }), /no cases to check/);
});
test('one key with two values in two pages fails', () => {
  const root = pool();
  put(root, PAGE, '# Light\n`--gap: 8px` and `rate=2`\n');
  put(root, 'clean-pool/websites/two.md',
    '# Two\n```css\n:root{--gap:9px;}\n```\n');
  assert.match(check(root), /--gap has two values/);
  assert.doesNotMatch(check(root), /rate has two/);
  put(root, 'clean-pool/websites/two.md', '# Two\n`--gap: 8px`\n');
  assert.doesNotMatch(check(root), /two values/);
});
test('draft lists what is missing and passes, strict fails', () => {
  const root = pool();
  add(root, [PAGE], { writer: W });
  assert.equal(check(root, { draft: true }), '');
  assert.match(check(root), /light\.md: not tried, used, read/);
  assert.equal(servedFiles(root).size, 0);
});
test('status counts tried, used, read and served', () => {
  const root = pool();
  put(root, CASE, '# Zentry\n');
  add(root, [CASE], { writer: W, read: R });
  enter(root);
  assert.deepEqual(status(root),
    { files: 2, rows: 2, tried: 1, used: 1, read: 2, served: 1 });
});
