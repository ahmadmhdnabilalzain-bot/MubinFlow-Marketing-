// The picture door's 4sd word bans are asked at the prompt gate, so a
// prompt that says "no neon" is revised before an image call, and the
// image call carries the guideline checklist the door needs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { banFaults, writerTask } from './lib/preview-prompt.mjs';
import { premake } from './lib/pre-make.mjs';
import { guidelinesOf } from './lib/plan-guidelines.mjs';

test('banned words are faults even inside a "no ..." sentence', () => {
  assert.equal(banFaults('Deep ink ground, no neon, no stock photo.').length,
    2);
  assert.deepEqual(banFaults('A pure black #000 ground.'), []);
  assert.deepEqual(banFaults('Deep ink #10151C ground, cool light.'), []);
});

test('the writer is told the banned words and the door agrees', () => {
  const t = writerTask({ concept: { id: 'c', palette: [] }, shared: '',
    context: '', refs: [], limit: 3000, fix: [], pf: undefined });
  assert.match(t, /never uses the banned words/);
});

test('with the guideline files listed the door has no checklist fault',
() => {
  const files = guidelinesOf().files;
  assert.ok(files.length > 0);
  const out = premake({ kind: 'pictures', madeBy: 'gateway', inputs: [],
    prompt: 'Deep ink ground.', checklist: files });
  assert.ok(!out.some((r) => r.rule === 'checklist'),
    JSON.stringify(out));
});
