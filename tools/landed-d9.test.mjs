import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const read = (f) => readFileSync(f, 'utf8');
const sd = (f) => read(`skills/sound-designer/${f}`);

test('d9 destination table and Choosing hold the read figures', () => {
  const t = sd('frameworks/levels-ducking-and-bands.md');
  assert.ok(t.includes('## Loudness by destination, read 2026-12-14'));
  assert.ok(t.includes('-14 LUFS'));
  assert.ok(t.includes('## Choosing'));
});

test('d9 music terms: only the last plan allows broadcast', () => {
  const t = sd('frameworks/music-and-licensing.md');
  assert.ok(t.includes('Enterprise Music'));
  assert.ok(!t.includes('Write\n  that row'));
});

test('d9 sources block S12802 to S12805 is present', () => {
  const s = sd('sources.md');
  for (let n = 12802; n <= 12805; n++) {
    assert.ok(s.includes(`## S${n}\n`), `S${n}`);
  }
});

test('edge: every playbook and framework has a Choosing section', () => {
  const dirs = ['playbooks', 'frameworks'];
  for (const d of dirs) {
    for (const f of readdirSync(`skills/sound-designer/${d}`)) {
      assert.ok(sd(`${d}/${f}`).includes('## Choosing'), `${d}/${f}`);
    }
  }
});

test('d9 eval file has at least 15 questions', () => {
  const q = read('evals/sound-designer/d9-questions.md');
  assert.ok((q.match(/^### Q\d+/gm) || []).length >= 15);
  assert.ok((q.match(/\(selection\)/g) || []).length >= 5);
});
