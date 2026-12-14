// Proves unit D8 (film producer and editor depth) landed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const rd = (p) => readFileSync(p, 'utf8');
const FILES = [
  ['skills/film-editor/frameworks/speed-and-time.md', 'S12700'],
  ['skills/film-editor/playbooks/auto-captions.md', 'S12701'],
  ['skills/film-editor/frameworks/trailer-structure.md', '## Choosing'],
  ['skills/film-editor/frameworks/picture-lock.md', '## Choosing'],
  ['skills/film-producer/frameworks/camera-and-lens-language.md',
    'S12710'],
  ['skills/film-producer/frameworks/light-design.md', 'S12720'],
];

test('deepened files hold a Choosing section and their source', () => {
  for (const [f, needle] of FILES) {
    const t = rd(f);
    assert.ok(t.includes('## Choosing'), f);
    assert.ok(t.includes(needle), `${f} lacks ${needle}`);
  }
});

test('source ids are listed in each pack', () => {
  const ed = rd('skills/film-editor/sources.md');
  const pr = rd('skills/film-producer/sources.md');
  for (const id of ['S12700', 'S12701', 'S12702']) {
    assert.ok(ed.includes(`## ${id}`));
  }
  for (const id of ['S12710', 'S12720']) {
    assert.ok(pr.includes(`## ${id}`));
  }
});

test('evals hold selection and expert questions', () => {
  for (const f of ['evals/film-editor/d8-questions.md',
    'evals/film-producer/d8-questions.md']) {
    const t = rd(f);
    assert.ok(/\(selection\)/.test(t) && /\(expert\)/.test(t), f);
  }
});

test('the UAE attempt is recorded and gives no figure', () => {
  const t = rd(
    'skills/film-producer/library/m10/uae-rates-and-drones-today.md');
  assert.ok(t.includes('Second attempt'));
  assert.ok(!/AED\s*\d/.test(t));
});
