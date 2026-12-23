// An order that reads its words first draws no picture of any kind, posts
// and carousels included, until the person who ordered approves them.
// Silence approves nothing. Every model and picture is a stand-in.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { walkWordsFirst } from './lib/social-held-walk.mjs';

test('nothing is drawn until the words are approved', async () => {
  const got = await walkWordsFirst();
  assert.deepEqual(got.first.calls.picture, 0);
  for (const p of got.first.pieces) {
    assert.equal(p.check, 'script', p.id);
    assert.deepEqual(p.files, [], p.id);
    assert.match(p.scripting.text.en, /Caption \(en\): /);
  }
  // days of silence approve nothing
  assert.equal(got.later.calls.picture, 0);
  assert.ok(got.later.pieces.every((p) => p.scripting.status === 'open'));
  await got.approve('p1');
  assert.equal(got.now.calls.picture, 1);
  assert.ok(got.now.pieces[0].files.length > 0);
  assert.deepEqual(got.now.pieces[1].files, []);
});
