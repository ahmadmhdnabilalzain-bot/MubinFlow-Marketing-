// A replaced talk is its own end: nobody has judged what stands, so no
// gate reads it as done. Only a newer, settled talk on the piece does.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { briefTalkProblems } from './lib/brief-arabic-talk.mjs';
import { passed } from './lib/chat-kept.mjs';
import { copyReviewProblems } from './lib/copy-review-talk.mjs';
import { pageTalkProblems } from './lib/page-review-talk.mjs';
import { valueTalkProblems } from './lib/talk-gate.mjs';
import { goesOn, openRuled, passes, unsettled } from './lib/talk-state.mjs';
import { superseded } from './lib/talk-superseded.mjs';
import { talkProblems } from './lib/talks.mjs';

const open = (channel, id = 'x/1') => ({ id, channel, asker: 'a', to: 'b',
  state: 'answered', question: 'q', ruler: 'm', turns: [{ by: 'a',
    kind: 'ask', text: 'no', at: 'a' }] });
const gone = (channel) => superseded(open(channel), 'the release');
const later = (channel) => ({ ...open(channel, 'x/1#2'),
  state: 'confirmed', askedAt: '9999' });

test('a replaced talk passes nothing', () => {
  const t = gone('open-talk');
  assert.equal(unsettled(t), true);
  assert.equal(goesOn(t), false);
  assert.equal(passes({ outcome: 'pass', talk: t }), false);
  assert.deepEqual(talkProblems([t]), ['replaced, not yet judged: x/1']);
});

test('no outward gate reads it as done', () => {
  assert.equal(pageTalkProblems({ talks: [gone('page-review')] }).length, 1);
  const brief = superseded(open('arabic-pass', 'arabic-pass:brief:x'),
    'the release');
  assert.equal(briefTalkProblems({ talks: [brief] }).length, 1);
  assert.equal(valueTalkProblems({ talks: [gone('open-talk')] }).length, 1);
  assert.equal(passed({ talks: [gone('chat-reply')] }, { talk: 'x/1' }),
    false);
});

test('a later confirmed talk on the piece settles it', () => {
  const list = [gone('open-talk'), later('open-talk')];
  assert.deepEqual(talkProblems(list), []);
  assert.equal(openRuled(list), false);
  // where it stands in the list says nothing; an older talk does not
  assert.deepEqual(talkProblems([later('open-talk'), gone('open-talk')]),
    []);
  assert.equal(talkProblems([gone('open-talk'), { ...later('open-talk'),
    askedAt: '0' }]).length, 1);
  assert.equal(talkProblems([gone('open-talk'), { ...later('open-talk'),
    id: 'y/1' }]).length, 1);
});

test('copy review does not go out on a replaced talk', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'replaced-'));
  fs.mkdirSync(path.join(dir, 'docs'));
  fs.writeFileSync(path.join(dir, 'docs', 'website-copy-pages-review.json'),
    JSON.stringify({ talks: [gone('copy-review')] }));
  assert.deepEqual(copyReviewProblems(path.join(dir, 'order.json')),
    ['replaced, not yet judged: x/1']);
});
