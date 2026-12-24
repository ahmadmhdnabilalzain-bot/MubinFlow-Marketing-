// A maker's prompt notes reach only that maker's writers (5aw).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { craftFor } from './lib/craft-handover.mjs';

const MUSE_PAGE = 'skills/media-generation/muse-prompting.md';

test('5aw: Muse Video notes never reach a Happy Wan writer', () => {
  for (const model of ['Happy Wan 1.0', 'happy-wan', 'wan-fal']) {
    for (const work of ['film-write', 'film-judge']) {
      const got = craftFor({ work, model, people: true });
      assert.ok(!got.files.includes(MUSE_PAGE), `${model} ${work}`);
      assert.deepEqual(got.missing, []);
    }
  }
  assert.ok(craftFor({ work: 'film-write', model: 'muse-video-2' })
    .files.includes(MUSE_PAGE));
});
