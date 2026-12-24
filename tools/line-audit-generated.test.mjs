// A generated page is accepted without a re-read only when its
// regeneration alone changed it, its sources are read and its generator
// is the one a reader saw (LEDGER 5bg).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { countLines, sha12 } from './line-audit.mjs';

const TOOL = fileURLToPath(new URL('./line-audit.mjs', import.meta.url));
const UNITS = 'docs/briefs/attachments/line-audit';
const GEN = `import fs from 'node:fs';
const want = '# Page\\n' + fs.readFileSync('src.txt', 'utf8');
for (const p of ['p.md', 'q.md']) {
  if (process.argv.includes('--check')) {
    if (fs.readFileSync(p, 'utf8') !== want) process.exit(1);
  } else fs.writeFileSync(p, want);
}
`;

const put = (root, rel, text) => {
  fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
  fs.writeFileSync(path.join(root, rel), text);
};
const get = (root, rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const git = (root, ...a) => execFileSync('git', ['-C', root,
  '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { stdio: 'pipe' });
const commit = (root) => {
  git(root, 'add', '-A');
  git(root, 'commit', '-qm', 'c');
};
const run = (root, ...a) => spawnSync(process.execPath, [TOOL, ...a,
  '--root', root, '--rows', path.join(root, 'rows')], { encoding: 'utf8' });
const regen = (root) => execFileSync(process.execPath, ['gen.mjs'],
  { cwd: root });
const row = (root, f) => {
  const b = Buffer.from(get(root, f));
  return [f, countLines(b), sha12(b), '-', 0, `holds ${f}`].join('\t');
};
const read = (root, ...files) => {
  const kept = get(root, 'rows/1.tsv').split('\n').filter((l) => l
    && !files.includes(l.split('\t')[0]));
  put(root, 'rows/1.tsv',
    `${[...kept, ...files.map((f) => row(root, f))].join('\n')}\n`);
};
const status = (root) => {
  const r = run(root, 'status', '--json');
  return { code: r.status, ...JSON.parse(r.stdout) };
};

// Two pages made from one source, all three read and stamped.
function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-gen-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  put(root, 'gen.mjs', GEN);
  put(root, 'src.txt', 'one\n');
  regen(root);
  put(root, 'org/knowledge-pool.json', JSON.stringify({ tree: {
    'p.md': ['P'], 'q.md': ['Q'], 'src.txt': ['S'] } }));
  put(root, 'org/line-audit-generated.json', JSON.stringify([{
    generator: ['gen.mjs'], sources: ['src.txt'],
    pages: ['p.md', 'q.md'], check: ['node', 'gen.mjs', '--check'] }]));
  put(root, `${UNITS}/1.txt`, 'p.md\nq.md\nsrc.txt\n');
  put(root, 'rows/1.tsv', '');
  git(root, 'init', '-q');
  read(root, 'p.md', 'q.md', 'src.txt');
  assert.equal(run(root, 'stamp', 'p.md', 'q.md').status, 0);
  commit(root);
  return root;
}

// The source changes, the pages are regenerated, the source is re-read.
function change(root) {
  put(root, 'src.txt', 'two\n');
  regen(root);
  commit(root);
  read(root, 'src.txt');
}

test('a regenerated page of a read source is accepted and named', (t) => {
  const root = fixture(t);
  change(root);
  const s = status(root);
  assert.equal(s.code, 0);
  assert.deepEqual(s.generated.paths.sort(), ['p.md', 'q.md']);
  assert.match(run(root, 'status').stdout,
    /generated from read sources: 2/);
});

test('a page whose source is unread is not accepted', (t) => {
  const root = fixture(t);
  put(root, 'src.txt', 'two\n');
  regen(root);
  commit(root);
  const s = status(root);
  assert.equal(s.code, 1);
  assert.equal(s.generated.files, 0);
  assert.equal(s.changed.files, 3);
});

test('a changed generator needs a reader of one of its pages', (t) => {
  const root = fixture(t);
  put(root, 'gen.mjs', `${GEN}// changed\n`);
  change(root);
  assert.equal(status(root).code, 1);
  read(root, 'p.md');
  assert.equal(run(root, 'stamp', 'p.md').status, 0);
  const s = status(root);
  assert.equal(s.code, 0);
  assert.deepEqual(s.generated.paths, ['q.md']);
});

test('a hand edit of a generated page is not accepted', (t) => {
  const root = fixture(t);
  put(root, 'p.md', '# Page\nby hand\n');
  commit(root);
  const s = status(root);
  assert.equal(s.code, 1);
  assert.deepEqual(s.changed.paths, ['p.md']);
});

test('a page never stamped is not accepted', (t) => {
  const root = fixture(t);
  put(root, 'rows/1.tsv', '');
  read(root, 'p.md', 'q.md', 'src.txt');
  change(root);
  assert.equal(status(root).code, 1);
});

test('stamp refuses a page with no current row and a plain file', (t) => {
  const root = fixture(t);
  assert.equal(run(root, 'stamp', 'src.txt').status, 2);
  put(root, 'p.md', 'changed\n');
  assert.equal(run(root, 'stamp', 'p.md').status, 2);
});
