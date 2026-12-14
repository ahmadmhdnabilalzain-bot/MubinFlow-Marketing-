// Checks that unit D48 landed: vendor-dated seat references, the Remotion
// licence terms, their sources and the questions.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const PACK = 'skills/film-editor';
const read = (p) => fs.readFileSync(`${PACK}/${p}`, 'utf8');
const FILES = ['library/h4/premiere-and-ae-reference.md',
  'library/h4/resolve-edit-page.md', 'library/h4/final-cut-reference.md',
  'library/h4/avid-and-frameio.md', 'frameworks/code-rendered-video.md'];

test('each file cites a D48 source that exists in sources.md', () => {
  const src = read('sources.md');
  for (const f of FILES) {
    const ids = read(f).match(/S167\d\d/g) || [];
    assert.ok(ids.length > 0, f);
    for (const id of ids) assert.match(src, new RegExp(`^## ${id}$`, 'm'));
  }
});

test('the Remotion terms and the index link are in place', () => {
  const t = read('frameworks/code-rendered-video.md');
  assert.match(t, /up to 3 people/);
  assert.match(t, /USD 0\.01 a render/);
  assert.doesNotMatch(t, /not read here/);
  assert.match(read('library/h4/index.md'), /avid-and-frameio\.md/);
});

test('questions file holds at least 25 keyed questions', () => {
  const q = fs.readFileSync('evals/film-editor/d48-questions.md', 'utf8');
  assert.ok((q.match(/^### D\d+/gm) || []).length >= 25);
});
