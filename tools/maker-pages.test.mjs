// The lead's ruling under LEDGER 5dt and 5dy: a step that calls a model
// keeps reading that model's guide, and nothing of the old pool.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { doorOf } from './lib/usage.mjs';
import { withActions } from './lib/actions.mjs';
import { systemWith, messageOf } from './lib/prompt-cache.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'maker-pages-'));
/** Everything the call of a step is sent besides its own task. */
const sent = (step, more = {}) => {
  const k = doorOf({ role: 'creative-director', job: 'j', step,
    service: 'social-content', ...more }, dir);
  return { k, text: `${systemWith(k, 'role words')}\n${messageOf('task', k)}` };
};
const pages = (text) => [...new Set(text.match(
  /docs\/benchmarks\/makers\/[\w-]+\.md/g) ?? [])];

test('a step that writes for a picture model reads its guide', () => {
  const { k, text } = sent('social-direct');
  assert.ok(pages(text).includes(
    'docs/benchmarks/makers/picture-nano-banana-3.md'), pages(text).join());
  assert.ok(k.makerPages.length > 0);
  assert.deepEqual(k.makerPages.filter((f) => f.startsWith('skills/')), []);
  assert.doesNotMatch(text, /skills\//);
});

test('the guide follows the model the call renders with', () => {
  const { text } = withActions({ model: 'seedream-5.5' }, () =>
    sent('social-direct'));
  assert.ok(pages(text).includes(
    'docs/benchmarks/makers/picture-seedream-5-5.md'), pages(text).join());
});

test('a film step reads the video guide; a plain step reads none', () => {
  assert.ok(pages(sent('direct').text).some((f) => /video-/.test(f)));
  assert.deepEqual(pages(sent('write').text).filter((f) =>
    /picture-|video-/.test(f)), []);
});

test('a model with no guide never stops the step (4zo)', () => {
  const { k } = withActions({ model: 'no-such-model' }, () =>
    sent('social-direct'));
  assert.equal(k.agent, 'creative-director');
  assert.deepEqual(pages(k.guides ?? '').filter((f) =>
    /picture-|video-/.test(f)), []);
});

test('a task that already carries the pages is not sent them twice', () => {
  const first = sent('social-direct').k.guides;
  const again = sent('social-direct', { query: `${first}\ntask` }).k;
  assert.ok(!again.guides);
});
