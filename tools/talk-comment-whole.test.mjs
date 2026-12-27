// A client's words are never cut: the reader and the handover to the
// maker both carry the whole comment, however long.
import assert from 'node:assert/strict';
import test from 'node:test';
import './lib/ts-load.mjs';
const { readComment } = await import('./lib/comment-reading.mjs');
const { standInTalk } = await import('./lib/social-talk-standin.mjs');

const END = 'AND REMOVE THE PHONE NUMBER';

test('a long comment reaches the reader and the maker whole', async () => {
  const comment = `${'Make it warmer, please. '.repeat(250)}${END}`;
  assert.ok(comment.length > 5000);
  const tasks = [];
  const talks = [];
  await readComment({ comment, piece: 'p1', told: {}, model: 'm',
    service: 'social', keep: { talks, id: 'c/1' },
    ask: async (q) => {
      tasks.push(q.task);
      return { text: q.task.includes('"earlierWishes"')
        ? '{"changes_piece":true,"about_piece":["warmer"]}'
        : (await standInTalk(q)).text ?? '{}' };
    } }).catch(() => {});
  assert.ok(tasks[0].includes(END), 'the reader');
  assert.ok(talks[0].question.includes(END), 'the handover');
  assert.ok(talks[0].question.length > comment.length);
});
