// Retrieval check of the effects craft (docs/briefs/w-craft-pack.md,
// done-when 4): ten paraphrased questions, each asked as the service and
// the order step that would ask it, reach a section of the CGI and
// effects pack in the top three, through the same BM25 index and step
// filter the runner uses. No model is called.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCorpus, retrieve } from './lib/retrieval-set.mjs';
import { PACK_PREFIX, QUESTIONS } from './craft-cgi-vfx-questions.mjs';

const docs = loadCorpus();

test('ten paraphrased questions reach the effects pack in the top 3', () => {
  assert.equal(QUESTIONS.length, 10);
  const misses = [];
  for (const [service, step, words] of QUESTIONS) {
    const top = retrieve({ q: words, service, step, filters: {} }, docs,
      { filter: true, label: true, limit: 3 });
    if (!top.some((h) => h.doc.id.startsWith(PACK_PREFIX))) {
      misses.push(`${service}/${step}: ${words} -> ${top.map((h) =>
        h.doc.id).join(' | ')}`);
    }
  }
  assert.deepEqual(misses, []);
});
