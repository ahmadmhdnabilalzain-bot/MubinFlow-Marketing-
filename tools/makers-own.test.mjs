// The makers of pictures and films, and their judges, are given the
// owner's film guide and the people rule (5ax, 4zi).
import test from 'node:test';
import assert from 'node:assert/strict';
import { ROOT } from './lib/craft-handover.mjs';
import { makerPages } from './lib/maker-pages.mjs';
import { writerSystem } from './lib/maker-write.mjs';
import { OWNER_GUIDE, PEOPLE_LINES } from './lib/makers-own.mjs';
import { QUESTION } from './lib/people-judge.mjs';
import { filmRefusal } from './lib/social-genfilm-plan.mjs';
import { seatText } from './rule-reach.mjs';

const block = (actions, stepKind) => makerPages({ actions, stepKind,
  role: 'film-producer' }, { order: {}, root: ROOT }).block;

test('a film maker and its judge get the guide and the people rule', () => {
  for (const kind of ['submit', 'review']) {
    const got = block(['film-shot'], kind);
    assert.ok(got.includes(OWNER_GUIDE) && got.includes('## Motion graphics'));
    assert.ok(got.includes(PEOPLE_LINES), kind);
    assert.match(got, /24 fps/);
    assert.match(got, /A title is never still/);
  }
  assert.ok(block(['motion-script']).includes(OWNER_GUIDE));
  assert.ok(!block(['caption']).includes(OWNER_GUIDE));
});

test('a prompt writer: the guide for video, the people rule for both', () => {
  const video = writerSystem('muse-video-2');
  assert.ok(video.includes(OWNER_GUIDE) && video.includes(PEOPLE_LINES));
  const still = writerSystem('nano-banana-3');
  assert.ok(still.includes(PEOPLE_LINES) && !still.includes(OWNER_GUIDE));
  assert.match(QUESTION, /a type in place of a particular person/);
});

test('a guest in a uniform is refused, as a speaker is', () => {
  const out = filmRefusal({ shots: [{ scene: 'a counter', seconds: 4 }],
    guest: { look: 'a man in a police uniform' } });
  assert.match(JSON.stringify(out), /guest\.look:/);
});

test('website concept makers and the judge carry one prompt a concept', () => {
  for (const seat of ['creative-director', 'quality-reviewer']) {
    assert.match(seatText(seat, 'website', ROOT).replace(/\s+/g, ' '),
      /five concepts, five Nano Banana 3 pictures, none built by code/, seat);
  }
});
