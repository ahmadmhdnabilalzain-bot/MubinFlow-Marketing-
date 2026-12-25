// What the copywriter is told beyond the standing rules: the film guide
// for a film, the slides for a carousel, the awareness goal, what the
// signed brief forbids, and the earlier pieces of the set.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { guidesFor } from './lib/social-guides.mjs';
import { loopConfig } from './lib/gen-loop-config.mjs';
import { loopWriter } from './lib/social-loop.mjs';
import { scratchFolder } from './lib/scratch-folder.mjs';

const brief = { languages: ['en'], business: 'Studio', goals: 'Brand awareness',
  mustNotSay: ['Any price'] };
const forms = (x) => guidesFor([x], brief);

test('a film reel is told its one idea; no playbook page rides', () => {
  const film = forms('a reel with a generated `film` (kind reel)');
  assert.match(film, /For the `film` piece/);
  assert.doesNotMatch(film, /# Generated film for reels and stories/);
  assert.doesNotMatch(forms('a post (kind post)'), /For the `film` piece/);
});
test('a carousel is told its slides', () => {
  assert.match(forms('a carousel (kind carousel)'), /design\.slides|`slides`/);
  assert.doesNotMatch(forms('a post (kind post)'), /slides/);
});
test('awareness: one idea with the name, no hard sell or demo', () => {
  const g = forms('a post (kind post)');
  assert.match(g, /one idea/);
  assert.match(g, /no demo booking/);
  assert.match(g, /one campaign/);
  assert.doesNotMatch(guidesFor([], { languages: ['en'],
      goals: 'weekday visits' }),
    /one idea/);
});
test('what the signed brief forbids is named as forbidden', () => {
  assert.match(forms('a post (kind post)'), /mustNotSay/);
  assert.equal(guidesFor(undefined, { languages: ['en'], goals: 'sales' }), '');
});
test('planted: the loop writer sends the guides in its task', async () => {
  let task;
  const ask = async (c) => { task ??= JSON.stringify(c);
    return { text: '[]', model: c.model }; };
  await loopWriter(ask, { config: loopConfig(),
    folder: scratchFolder() })(brief, ['2026-12-28'],
    'instagram', '', [], ['a reel with a generated `film` (kind reel)'])
    .catch(() => {});
  assert.match(task, /For the `film` piece/);
});

test('a static and a motion reel each carry their own guide', () => {
  assert.match(forms('a post (kind post)'), /For the static post/);
  assert.match(forms('a reel with `motion` (kind reel)'),
    /For the motion piece/);
  assert.doesNotMatch(forms('a post (kind post)'), /For the motion piece/);
});
test('claim rules, the offer and the brand colours are pointed at', () => {
  const g = guidesFor([], { languages: ['en'],
      claimRules: ['No prices'], offer: 'x',
    brandColours: { ground: '#10151C' } });
  for (const k of ['claimRules', 'offer', 'brandColours']) {
    assert.match(g, new RegExp('`' + k + '`'));
  }
});

test('each form shows the craft in other trades, none to copy, and no '
  + 'family is named', () => {
  for (const [form, trade] of [['a post (kind post)', /dental/],
    ['a carousel (kind carousel)', /facilities/],
    ['a reel with `motion` (kind reel)', /car wash/],
    ['a reel with a generated `film` (kind reel)', /florist/]]) {
    assert.match(forms(form), trade);
    assert.match(forms(form), /copy no line, subject or picture/);
  }
  assert.match(forms('a post (kind post)'), /leave `family`/);
});

test('with filed facts the writer must give the idea and its reason', () => {
  const g = guidesFor([], { languages: ['en'], facts: { audience: [] } });
  assert.match(g, /"idea", "because"/);
  assert.match(g, /when it holds none, claim none/);
  assert.doesNotMatch(guidesFor([], { languages: ['en'] }), /"because"/);
});
