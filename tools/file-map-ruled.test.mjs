// The lead's rulings on files the tool could not decide (LEDGER 5dr).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { edgesOf } from './lib/file-map/edges.mjs';
import { repoOf } from './lib/file-map/repo.mjs';
import { applyRuled, citedFiles, ruledFiles }
  from './lib/file-map/ruled.mjs';
import { deletionList } from './lib/file-map/stays.mjs';

const judge = (files, rules) => {
  const repo = repoOf(Object.keys(files), (p) => files[p]);
  return ruledFiles(repo, (f) => edgesOf(repo, f),
    Object.keys(files), { keep: [], gone: [], ...rules });
};
const LIVE = 'apps/web/scripts/live.ts';
const web = (more) => ({ [LIVE]: '', 'apps/web/package.json': '{}',
  ...more });
const gone = { gone: ['apps/web/scripts/**'] };

test('a ruled-gone script that nothing needs goes', () => {
  assert.deepEqual([...judge(web({}), gone).gone], [LIVE]);
});

test('it stays, with the reason, when a test runs it by name', () => {
  const r = judge(web({ 'apps/web/tests/a.test.ts':
    'spawn(["tsx", "scripts/live.ts"]);' }), gone);
  assert.equal(r.gone.has(LIVE), false);
  assert.equal(r.held.get(LIVE), 'apps/web/tests/a.test.ts');
});

test('it stays when a script, workflow or kept README names it', () => {
  for (const [at, text] of [
    ['apps/web/package.json', '{"scripts":{"d":"tsx scripts/live.ts"}}'],
    ['.github/workflows/x.yml', 'run: node apps/web/scripts/live.ts'],
    ['apps/web/README.md', 'Run `scripts/live.ts`.'],
    ['apps/web/tests/b.test.ts', 'import "../scripts/live";']]) {
    const r = judge(web({ [at]: text }), gone);
    assert.equal(r.held.get(LIVE), at, at);
  }
});

test('a longer name is not this file, and keep beats gone', () => {
  const other = web({ 'apps/web/tests/a.test.ts':
    'spawn("scripts/live.tsx"); spawn("other-scripts/live.ts");' });
  assert.equal(judge(other, gone).gone.has(LIVE), true);
  const r = judge(web({}), { ...gone, keep: [LIVE] });
  assert.deepEqual([[...r.keep], [...r.gone]], [[LIVE], []]);
});

test('a ruled-gone file never leaves a folder that stays', () => {
  const p = 'packages/proof-x/scripts/build.ts';
  const repo = repoOf([p], () => '');
  const list = deletionList(repo, (f) => edgesOf(repo, f), [p], {
    goes: ['packages/'], stays: ['packages/proof-'], proven: {},
    gone: new Set([p]) });
  assert.deepEqual([...list], []);
});

test('what a staying script imports or opens is never listed', () => {
  const at = 'packages/x/live/';
  const files = { 'packages/x/package.json': '{}',
    [`${at}run.ts`]: `import './kit';\nbuild('${at}page.ts');`,
    [`${at}kit.ts`]: "import './deeper';", [`${at}deeper.ts`]: '',
    [`${at}page.ts`]: '', [`${at}old.ts`]: '' };
  const repo = repoOf(Object.keys(files), (p) => files[p]);
  const gone = new Set(['kit', 'deeper', 'page', 'old']
    .map((n) => `${at}${n}.ts`));
  // run.ts was held back, so it is not among the unused
  const list = deletionList(repo, (f) => edgesOf(repo, f), [...gone],
    { goes: [], stays: [], proven: {}, gone });
  assert.deepEqual([...list], [`${at}old.ts`]);
});

test('a mention of the folder from elsewhere does not hold its files', () => {
  const p = 'packages/x/live/old.ts';
  const files = { 'packages/x/package.json': '{}', [p]: '',
    'apps/web/src/notes.ts': "read('packages/x/live'); say('old.ts');" };
  const repo = repoOf(Object.keys(files), (f) => files[f]);
  const list = deletionList(repo, (f) => edgesOf(repo, f), [p],
    { goes: [], stays: [], proven: {}, gone: new Set([p]) });
  assert.deepEqual([...list], [p]);
});

test('the repository rules keep every tool test npm run check runs', () => {
  const real = JSON.parse(fs.readFileSync('org/file-map-stays.json', 'utf8'));
  const files = { 'tools/x.test.mjs': "import './lib/x.mjs';",
    'tools/lib/x.mjs': '' };
  const repo = repoOf(Object.keys(files), (p) => files[p]);
  const edges = (f) => edgesOf(repo, f);
  const unused = Object.keys(files);
  const map = { unused, edges, undecided: new Map() };
  const moved = applyRuled(repo, map, new Set(), real);
  assert.deepEqual([...deletionList(repo, edges, moved.unused,
    { ...real, gone: moved.gone })], []);
});

test('a staying script or page that writes a full path keeps the file', () => {
  const files = { 'tools/a.mjs': 'await import(`${ROOT}tools/lib/m.mjs`);',
    'tools/view.html': '<script src="/tools/lib/v.mjs"></script>',
    'tools/lib/m.mjs': "open('tools/lib/n.json');", 'tools/lib/n.json': '',
    'tools/lib/v.mjs': '', 'tools/lib/m.mjs.bak': '', 'tools/lib/o.mjs': '' };
  const repo = repoOf(Object.keys(files), (p) => files[p]);
  const unused = Object.keys(files).filter((p) => p.startsWith('tools/lib/'));
  const list = deletionList(repo, (f) => edgesOf(repo, f), unused,
    { goes: ['tools/'], stays: [], proven: {} });
  assert.deepEqual([...list], ['tools/lib/m.mjs.bak', 'tools/lib/o.mjs']);
});

test('a staying script keeps the file it builds a path to', () => {
  const files = { 'tools/a.mjs':
    "new Worker(path.join(HERE, 'lib', 't', 'worker.mjs'));",
  'tools/lib/t/worker.mjs': '', 'tools/lib/t/old.mjs': '' };
  const repo = repoOf(Object.keys(files), (p) => files[p]);
  const unused = ['tools/lib/t/worker.mjs', 'tools/lib/t/old.mjs'];
  const list = deletionList(repo, (f) => edgesOf(repo, f), unused,
    { goes: ['tools/'], stays: [], proven: {} });
  assert.deepEqual([...list], ['tools/lib/t/old.mjs']);
});

test('a ruling that stops following a script still keeps its worker', () => {
  const files = { 'tools/a.mjs':
    "new Worker(path.join(HERE, 'lib', 't', 'worker.mjs'));",
  'tools/lib/t/worker.mjs': '' };
  const repo = repoOf(Object.keys(files), (p) => files[p]);
  const list = deletionList(repo, () => ({ out: [] }),
    ['tools/lib/t/worker.mjs'],
    { goes: ['tools/'], stays: [], proven: {} });
  assert.deepEqual([...list], []);
});

test('a record the registers name, or a late dated one, stays', () => {
  const v = 'docs/verification/';
  const files = { 'LEDGER.md': `see ${v}a.txt`, 'org/r.json': '"b.txt"',
    'org/file-map.json': `"${v}c.txt"`, [`${v}a.txt`]: '',
    [`${v}b.txt`]: '', [`${v}c.txt`]: 'run on 2026-12-20',
    [`${v}d.txt`]: 'Run of 2026-12-25', [`${v}2026-12-26-e.txt`]: '' };
  const repo = repoOf(Object.keys(files), (p) => files[p]);
  const cited = { under: v, by: ['LEDGER.md', 'org/**'],
    not: ['org/file-map*'], dated: ['2026-12-25', '2026-12-26'] };
  const all = Object.keys(files).filter((p) => p.startsWith(v));
  assert.deepEqual([...citedFiles(repo, all, cited)].sort(),
    [`${v}2026-12-26-e.txt`, `${v}a.txt`, `${v}b.txt`, `${v}d.txt`]);
});

// The lead's first ruling: these are never on the deletion list.
test('screens, the website study and the ledger are never listed', () => {
  const real = JSON.parse(fs.readFileSync('org/file-map-stays.json', 'utf8'));
  const never = [
    'lab/x/media/product-screens-broker/a.png',
    'lab/x/media/product-screens/b.png',
    'jobs/j/desktop/broker-home.png', 'lab/craft-layout/public/products/c.png',
    'docs/briefs/site-v3-client/screens/projects/d.png',
    'docs/handover/2026-12-23-study.md', 'docs/plan/website-rival-study.md',
    'docs/briefs/w-sector-bar.md', 'docs/briefs/w-site-visitor.md',
    'docs/briefs/attachments/site-study-list.md', 'org/sector-bar.json',
    'lab/sector-bar-a/e.md', 'docs/briefs/w-broker-screens.md',
    'skills/taste/library/sector-bars/f.md', 'spend/g.json', 'LEDGER.md',
    'docs/history/h.md', 'docs/ledger/i.md', 'docs/owner-orders.md',
    'docs/knowledge-drafts/k.md', 'docs/handover/app-look.bundle',
    'packages/x/migrations/1.sql'];
  const repo = repoOf(never, () => '');
  const edges = (f) => edgesOf(repo, f);
  const moved = applyRuled(repo, { unused: never, edges,
    undecided: new Map() }, new Set(), real);
  assert.deepEqual([...deletionList(repo, edges, moved.unused,
    { ...real, gone: moved.gone })], []);
});
