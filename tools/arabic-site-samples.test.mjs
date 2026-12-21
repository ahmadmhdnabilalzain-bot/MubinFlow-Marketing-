// 4me, 4lc: the Arabic of the site templates, the invented proof sites
// and the component samples is demo text. No code that makes or serves
// a client's page reads it: only our own labs, galleries and checks do.
// The test proves that from the repository, so the claim is not text.
// If a template or proof site is ever wired into a client's build, this
// fails and that copy must be gated per site (group per site).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { arabicFiles } from './lib/arabic-scan.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEMO = ['page-templates', 'proof-cafe', 'proof-clinic', 'proof-gpu',
  'proof-law', 'proof-scroll'];
const SAMPLE_FILES = [
  'packages/ui-library/src/samples-ar.ts',
  'packages/ui-library/src/samples.ts',
  'packages/ui-library/src/elements/index-views/sample.ts',
  'packages/ui-library/src/elements/forms/words.ts',
  'packages/ui-library/src/elements/kit-words.ts',
  'packages/ui-library/src/elements/charts/words.ts',
  'packages/ui-library/src/elements/bank/words.ts',
  'packages/ui-library/src/elements/bank-motion/kinds.tsx',
];
// our own tools that read them: image makers, our judging shoots, and a
// count of the element specs
const OWN_TOOLS = new Set(['tools/template-art.mjs',
  'tools/templates-beat.mjs', 'tools/templates-beat.test.mjs',
  'tools/lib/door-scan-pool.mjs', 'tools/lib/element-library.mjs',
  'tools/lib/pick-catalogues.mjs',
  'tools/arabic-site-samples.test.mjs', 'tools/lib/arabic-scope.mjs',
  'tools/gap-lib-style-run.mjs']);
const CODE = /\.(ts|tsx|mjs|js|cjs)$/;
const SKIP = /(^|\/)(node_modules|dist|\.next|\.cache|lab|docs|tests?)$/;
const MENTION = new RegExp(`(packages/|@payroll/(marketing-)?|\\.\\./)`
  + `(${[...DEMO, 'ui-library'].join('|')})\\b`);

function walk(rel, out = []) {
  for (const e of fs.readdirSync(path.join(ROOT, rel),
    { withFileTypes: true })) {
    const r = `${rel}/${e.name}`;
    if (e.isDirectory()) { if (!SKIP.test(r)) walk(r, out); continue; }
    if (CODE.test(e.name) && !/\.(test|spec)\./.test(e.name)) out.push(r);
  }
  return out;
}

const own = (f) => [...DEMO, 'ui-library'].some((p) =>
  f.startsWith(`packages/${p}/`));

test('4me: no code that makes a client page reads the demo sets', () => {
  const files = ['packages', 'apps', 'tools', 'engines', 'internal',
    'library', 'protocol', 'agents'].filter((d) => fs.existsSync(
    path.join(ROOT, d))).flatMap((d) => walk(d));
  assert.ok(files.length > 500, 'the scan found the repository');
  const readers = files.filter((f) => !own(f) && !OWN_TOOLS.has(f)
    && MENTION.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
  assert.deepEqual(readers, [], 'a build, service or app reads a demo set: '
    + 'gate its copy per site before it can reach a client');
});

test('4me: no other package depends on a demo set', () => {
  const names = new Set(DEMO.map((p) => JSON.parse(fs.readFileSync(
    path.join(ROOT, 'packages', p, 'package.json'), 'utf8')).name));
  names.add('@payroll/marketing-ui-library');
  const bad = [];
  for (const d of ['packages', 'apps']) {
    for (const e of fs.readdirSync(path.join(ROOT, d))) {
      const f = path.join(ROOT, d, e, 'package.json');
      if (!fs.existsSync(f) || DEMO.includes(e) || e === 'ui-library') {
        continue;
      }
      const j = JSON.parse(fs.readFileSync(f, 'utf8'));
      const deps = Object.keys({ ...j.dependencies,
        ...j.devDependencies, ...j.peerDependencies });
      if (deps.some((n) => names.has(n))) bad.push(`${d}/${e}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('4me: the demo Arabic is a known list, so a new file is seen', () => {
  const roots = DEMO.map((p) => `packages/${p}/src`)
    .concat('packages/ui-library/src');
  const found = arabicFiles(ROOT, roots);
  const known = found.filter((f) => !f.startsWith('packages/ui-library/')
    || SAMPLE_FILES.includes(f));
  assert.deepEqual(found.filter((f) => !known.includes(f)), [],
    'Arabic in a ui-library file that is neither a sample nor moved');
  for (const f of SAMPLE_FILES) {
    assert.ok(found.includes(f), `${f} no longer holds Arabic: remove it`);
  }
});

test('4me: the gallery and docs only name samples, never the build', () => {
  const g = fs.readFileSync(path.join(ROOT,
    'packages/ui-library/gallery/page.tsx'), 'utf8');
  assert.match(g, /SAMPLE_AR/);
  assert.ok(!/site-deploy|worker-service|client-api/.test(g));
});
