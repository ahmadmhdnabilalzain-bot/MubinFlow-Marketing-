// FIX-FOLLOWUPS-7: lang and dir follow the gate. A source file that
// reads the gated store (org/client-arabic/lines) must not set a
// direction straight from the language asked for: it goes through
// shownLang / shownDir, which say Arabic only once the group is shown.
// A file that uses neither is refused. Left out: the city-name map
// (its text is the Arabic names themselves), the blog post pages (the
// post's own language) and the demo sites no client reads.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const SKIP = [/\/tests?\//, /\.test\./, /\/node_modules\//,
  /^packages\/(page-templates|proof-[a-z]+)\//,
  /^packages\/ui-library\//,
  // the map's labels are the Arabic city names, so their direction is
  // the names' own, not the gate's
  /^packages\/site-runtime\/src\/fx\/globe\/uae-map\.ts$/,
  // the blog post page takes the direction of the post's own text
  /^packages\/site-blog\/src\/(render|plan)\.ts$/,
  /^packages\/site-blog\/scripts\//,
  // the gallery harness of the controls' own layout tests: it sets the
  // page direction the controls are proved to mirror in
  /^packages\/ui-micro\/src\/strings\.ts$/];
const DIRECT = /(?:lang|l)\s*===\s*"ar"\s*\?\s*"rtl"|dirOf\(/;

const files = execSync('git ls-files "*.ts" "*.tsx" "*.mjs"',
  { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 })
  .split('\n').filter(Boolean)
  .filter((f) => !SKIP.some((r) => r.test(f)));

test('no file that reads the gated store sets dir from the language', () => {
  const bad = [];
  let readers = 0;
  for (const f of files) {
    const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
    if (!/client-arabic\/lines/.test(s)) continue;
    readers += 1;
    if (DIRECT.test(s) && !/shown(Lang|Dir)/.test(s)) bad.push(f);
  }
  assert.ok(readers > 0, 'the scan saw no reader of the store');
  assert.deepEqual(bad, [], 'use shownLang or shownDir from '
    + 'org/client-arabic/lines so dir follows whether Arabic is shown');
});
