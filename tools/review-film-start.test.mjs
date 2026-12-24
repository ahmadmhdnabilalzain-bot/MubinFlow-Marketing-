// A film is never made from words alone (5at): the usage gateway, which
// every direct paid call goes through, refuses one too. `fetch` is a
// stub, so nothing can leave or be paid.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fromWordsOnly, WORDS_ONLY } from './lib/film-start.mjs';
import { gatedFetch } from './lib/usage.mjs';

globalThis.fetch = async () => { throw new Error('SENT'); };
const post = (url, body) => gatedFetch(url,
  { method: 'POST', body: JSON.stringify(body) });
const refused = (p) => assert.rejects(p, (e) => e.message
  .includes(WORDS_ONLY));

test('a fal film asked from words alone never leaves', async () => {
  for (const path of ['meta/muse-video-2/text-to-video',
    'alibaba/happy-wan/text-to-video',
    'alibaba/happy-wan/reference-to-video',
    'fal-ai/another/text-to-video']) {
    await refused(post(`https://queue.fal.run/${path}`,
      { prompt: 'a loaf on a table' }));
  }
});

test('the other hosts that make films are held the same way', async () => {
  await refused(post('https://api.higgsfield.ai/bytedance/seedance/'
    + 'text-to-video', { prompt: 'a loaf' }));
});

test('empty or blank starts are words alone', () => {
  assert.equal(fromWordsOnly({ image_urls: ['', ''] }), true);
  assert.equal(fromWordsOnly({ image_url: {} }), true);
  assert.equal(fromWordsOnly({ reference_image_urls: ['data:x'] }), false);
});
