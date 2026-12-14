// Checks that unit D42 landed: web-developer vendor reads from S16100.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (p) => fs.readFileSync(p, 'utf8');

test('D42 sources exist, dated 2026-12-14', () => {
  const s = read('skills/web-developer/sources.md');
  for (let i = 16100; i <= 16118; i++) {
    assert.match(s, new RegExp(`## S${i}\\n`), `S${i}`);
  }
  assert.match(s, /S16118[\s\S]*retrieved: 2026-12-14/);
});

test('files cite the new sources and keep a Choosing section', () => {
  const cites = {
    'skills/web-developer/playbooks/shopify-store-setup.md': 'S16100',
    'skills/web-developer/tools.md': 'S16107',
    'skills/web-developer/library/j10/edge-caching.md': 'S16113',
    'skills/web-developer/uae.md': 'S16118',
  };
  for (const [f, id] of Object.entries(cites)) {
    assert.ok(read(f).includes(id), `${f} cites ${id}`);
  }
  assert.match(read('skills/web-developer/library/j10/edge-caching.md'),
    /## Choosing/);
});

test('evals and score table exist', () => {
  assert.ok(read('evals/web-developer/d42-questions.md').includes('### Q1'));
  assert.match(read('docs/assessment/depth/web-developer.md'), /## D42/);
});
