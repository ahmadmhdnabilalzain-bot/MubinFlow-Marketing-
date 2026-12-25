// The door serves what MAP.md's "Who opens what" table names, on a pool
// of the new shape: folders whole, the finder, the maker's manual.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { caseSites, cleanPrefix, NANO, REPO } from './lib/clean-door.mjs';

function pool(rows) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'clean-table-'));
  const put = (f, text) => {
    const p = path.join(root, 'clean-pool/websites', f);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, text);
  };
  put('MAP.md', `# Map\n\n## Who opens what (the door reads this)\n\n`
    + `| family | folders |\n|---|---|\n${rows}\n`);
  put('words/b.md', 'B page');
  put('words/a.md', 'A page');
  put('standard/rules.md', 'R page');
  put('cases/finder.md', 'finder');
  put('cases/alpha.md', 'alpha case');
  return root;
}

test('a family is served its row, in order, with the finder', () => {
  const root = pool('| design | standard/, words/ |');
  const got = cleanPrefix('design', root, REPO);
  assert.deepEqual(got.files, ['standard/rules.md', 'words/a.md',
    'words/b.md', 'cases/finder.md'].map((f) => `clean-pool/websites/${f}`)
    .concat(NANO));
  assert.ok(got.text.includes('B page'));
});

test('a folder with no page stops the step, and so does no row', () => {
  const root = pool('| design | standard/, empty/ |');
  assert.throws(() => cleanPrefix('design', root, REPO), /empty\//);
  assert.throws(() => cleanPrefix('build', root, REPO), /no row/);
});

test('the finder is not a case', () => {
  assert.deepEqual(caseSites(pool('| design | words/ |')), ['alpha']);
});

test('the real pool serves every family of the table', () => {
  for (const family of ['concept', 'design', 'motion', 'build']) {
    assert.ok(cleanPrefix(family).files.length > 3, family);
  }
});
