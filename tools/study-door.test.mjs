// The rival study's call carries its page and the rivals' pages only,
// and the gateway knows it by what it sends (4er).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { studyCall, studySystem, STUDY_PAGE } from './lib/study-door.mjs';

const spec = (s) => ({ provider: 'anthropic',
  studyRead: { task: 't', files: [], guides: [], ...s } });

test('the exact shape passes and names no pack', () => {
  const got = studyCall(spec({ system: studySystem() }));
  assert.equal(got.door.kind, 'rival-study');
  assert.equal(got.k.prefix, '');
  assert.ok(studySystem().includes(STUDY_PAGE));
  assert.ok(studySystem().length < 12_000);
});

test('any other text, a file or another provider is refused', () => {
  assert.equal(studyCall(spec({ system: `${studySystem()} more` })), null);
  assert.equal(studyCall(spec({ system: studySystem(),
    files: [{}] })), null);
  assert.equal(studyCall({ ...spec({ system: studySystem() }),
    provider: 'google' }), null);
});
