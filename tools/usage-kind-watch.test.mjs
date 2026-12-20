import test from 'node:test';
import assert from 'node:assert/strict';
import { kindOf, WATCHERS } from './lib/usage-kind.mjs';

test('a fal model that only watches is a model, not video', () => {
  assert.equal(kindOf({ provider: 'fal',
    model: 'fal-ai/video-understanding' }), 'models');
  assert.ok(WATCHERS.has('openrouter/router/video'));
  assert.equal(kindOf({ provider: 'fal',
    model: 'openrouter/router/video' }), 'models');
});

test('generation models with video in the name keep the video kind', () => {
  for (const m of ['fal-ai/kling-video/v2/master/text-to-video',
    'fal-ai/video-understanding-pro', 'alibaba/happy-wan/text-to-video']) {
    assert.equal(kindOf({ provider: 'fal', model: m }), 'video', m);
  }
});

test('only fal gets the exemption', () => {
  assert.equal(kindOf({ provider: 'higgsfield',
    model: 'fal-ai/video-understanding' }), 'video');
});

test('the gateway asks the pre-make checklist for video, not models', () => {
  const asks = (m) => ['pictures', 'video'].includes(kindOf({
    provider: 'fal', model: m }));
  assert.equal(asks('fal-ai/video-understanding'), false);
  assert.equal(asks('fal-ai/some-video-model'), true);
});

import { isRender } from './lib/render-plan.mjs';

test('a film watcher is no render; a generator with a prompt is', () => {
  const r = (path) => ({ provider: 'fal', path, json: { prompt: 'x' } });
  assert.equal(isRender(r('/fal-ai/video-understanding')), false);
  assert.equal(isRender(r('/fal-ai/kling-video/v2/text-to-video')), true);
});
