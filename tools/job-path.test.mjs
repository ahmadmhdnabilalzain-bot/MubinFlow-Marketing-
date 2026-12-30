// One place turns a job number into its folder (job-name.mjs `jobDir`): no
// other builds `internal/<job>` by hand.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
/** `internal` with a segment after it, in a join or a template. */
const BUILT = new RegExp('(?:join|resolve)\\([^;]*?[\'"`/]internal[\'"`]'
  + '\\s*,(?!\\s*[\'"]guide-gaps)|[\'"`/}]/?internal/\\$\\{'
  + '|(?:join|resolve)\\([^;]*?[\'"]jobs/internal[\'"]\\s*,'
  // the job straight under the jobs root, with no folder between
  + '|(?:join|resolve)\\(\\s*(?:process\\.env\\.MF_JOBS_ROOT|[\\w.]*[jJ]obsRoot'
  + '|root)\\s*,\\s*(?:[\\w.]*[jJ]ob(?:Number)?|JOB)\\b');
const SKIP = /\.test\.|testkit|node_modules|\/dist\/|\/out\//;

const files = (dir) => (fs.existsSync(dir)
  ? fs.readdirSync(dir, { recursive: true }).map((f) => path.join(dir,
    String(f))).filter((f) => /\.(mjs|ts|js)$/.test(f) && !SKIP.test(f))
  : []);

test('no place but jobDir builds a job path by hand', () => {
  const packages = fs.readdirSync(path.join(ROOT, 'packages'));
  const all = [...files(path.join(ROOT, 'tools')), ...packages.flatMap((p) =>
    ['src', 'live'].flatMap((d) => files(path.join(ROOT, 'packages', p, d))))];
  // a walk that finds no file would pass whatever the code says
  assert.ok(all.length > 500, String(all.length));
  const found = all.filter((f) => !f.endsWith('tools/lib/job-name.mjs')
    && BUILT.test(fs.readFileSync(f, 'utf8')))
    .map((f) => path.relative(ROOT, f)).sort();
  assert.deepEqual(found, []);
});

test('the pattern sees each way of building it', () => {
  for (const line of ["path.join(root, 'internal', job)",
    'path.join(jobsOf(p), "internal", JOB, b)', '`${root}/internal/${job}`',
    "path.join(root, 'jobs/internal', job, 'u')",
    "path.join(root, job, 'order.json')", 'resolve(jobsRoot, a.job)']) {
    assert.match(line, BUILT, line);
  }
  assert.doesNotMatch("path.join(root, 'internal')", BUILT);
});
