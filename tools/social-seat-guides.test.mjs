// Every social seat works from the pool's guides (LEDGER 4zl, 4zn,
// 4zt): asserted on the text the model receives, not on the files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const r = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/social-seat-guides-cases.mjs'], { cwd: root,
  encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const got = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : {};

// per seat: the actions its guides are for, and a page of each
const F = 'ad-script-craft';
const SEATS = {
  'repair post': [['caption', 'headline-hook'], ['social-captions']],
  'revise post': [['caption', 'headline-hook'], ['social-captions']],
  'repair carousel': [['caption', 'headline-hook', 'carousel'],
    ['carousel-and-thumbnail-brief']],
  'revise carousel': [['caption', 'headline-hook', 'carousel'],
    ['carousel-and-thumbnail-brief']],
  'repair reel': [['caption', 'headline-hook', 'film-script'], [F]],
  'revise reel': [['caption', 'headline-hook', 'film-script'], [F]],
  'senior carousel': [['judge:caption', 'judge:headline-hook',
    'judge:carousel'], ['standards-post']],
  'write carousel': [['caption', 'headline-hook', 'carousel'],
    ['social-captions', 'carousel-and-thumbnail-brief']],
  ideas: [['campaign-ideas', 'headline-hook'], ['campaign-idea']],
  'idea choice': [['judge:idea-choice'], ['idea-evaluation']],
  buyer: [['judge:buyer-reading'], ['idea-evaluation', 'ai-tells']],
  stranger: [['judge:stranger-reading'], ['frameworks/hooks']],
  'design post repair': [['colour-type', 'headline-hook'],
    ['choose-by-register']],
  'design post first': [['colour-type', 'headline-hook'],
    ['choose-by-register']],
  positioning: [['strategy'], ['strategy-kernel']],
  direction: [['campaign-direction'], ['content-pillars-campaigns']],
  comment: [['comment-reading'], ['feedback-translation']],
  'wish check': [['judge:caption', 'judge:headline-hook'],
    ['standards-post']],
  screens: [['judge:app-screen'], ['standards-ui-component']],
  lock: [['judge:picture-person'], ['craft-handover']],
  'film script': [['film-script'], [F, 'hook-starter-bank']],
  'film reading': [['judge:film-script', 'judge:buyer-reading'],
    [F, 'great-hook-script-story']],
};

test('the cases ran', () => { assert.equal(r.status, 0, r.stderr); });

for (const [name, [actions, pages]] of Object.entries(SEATS)) {
  test(`${name} receives its guides`, () => {
    const s = got[name];
    const head = /## The guides for this action: (.*)/.exec(s.text)?.[1];
    assert.ok(head, `no guides in the text (${s.error})`);
    for (const a of actions) {
      assert.ok(head.split(', ').includes(a), `${a} not in ${head}`);
    }
    for (const p of pages) {
      assert.match(s.text, new RegExp(`### G\\d+ from \\S*${p}`), p);
    }
    assert.ok(s.guides.opened.length > 0);
    assert.doesNotMatch(s.text, /sources\.md#L/);
  });
}

test('the right guides, not all: no film script on a still piece', () => {
  for (const name of ['repair post', 'repair carousel', 'write carousel',
    'senior carousel', 'design post first']) {
    assert.doesNotMatch(got[name].text,
      /## The guides for this action:.*film-script/, name);
  }
  assert.doesNotMatch(got['design post first'].text,
    /## The guides for this action:.*carousel/);
});

test('a step in no list takes the role\'s nearest action, gap recorded',
  () => {
    const s = got['unlisted step'];
    assert.match(s.text, /guides for this action: caption, headline-hook/);
    assert.match(got.gapsFile, /undeclared step social-new-thing/);
    assert.equal(s.guides.gaps[0].why, 'undeclared step social-new-thing');
  });

test('a call\'s own declaration wins over its step', () => {
  assert.match(got['own declaration'].text,
    /## The guides for this action: client-message\n/);
});
