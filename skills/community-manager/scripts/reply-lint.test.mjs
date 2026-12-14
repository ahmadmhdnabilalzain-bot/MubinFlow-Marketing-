import test from 'node:test';
import assert from 'node:assert/strict';
import { lintReply } from './reply-lint.mjs';

test('English draft that adopts the visit is flagged', () => {
  const hits = lintReply('We are sorry about YOUR visit and the wait.');
  assert.equal(hits[0].phrase, 'your visit');
});

test('Arabic draft that adopts the experience is flagged', () => {
  const hits = lintReply('يسعدنا أن تجربتكم معنا كانت جيدة');
  assert.ok(hits.some((h) => h.lang === 'ar'));
});

test('topic-only replies are clean in both languages', () => {
  assert.deepEqual(lintReply('Waiting times matter to us. Please call.'),
    []);
  assert.deepEqual(lintReply('أوقات الانتظار تهمنا. نرجو الاتصال بنا.'),
    []);
});
