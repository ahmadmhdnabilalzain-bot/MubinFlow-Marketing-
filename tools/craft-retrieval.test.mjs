// Retrieval check for the motion graphics craft (W-CRAFT-PACK): ten
// paraphrased questions a seat asks while planning a reel's titles,
// marks, figures, plates and joins. Each must reach the motion
// graphics material (the motion pack or the studio catalogue) in its
// first three files, and at least six must reach one of the four new
// craft files there. Seats are those that own the motion pack.
import test from 'node:test';
import assert from 'node:assert/strict';
import { retrieve } from './lib/pool-retrieve.mjs';

const ASKS = [
  ['film-editor', 'Plan the lower third and name card for a clinic reel: '
    + 'timing, size and placement'],
  ['generation-specialist', 'Ask for a transparent element to animate '
    + 'over footage and a plate with an empty clean zone for the '
    + 'headline: what never goes in the picture'],
  ['graphic-designer', 'Animate a counter figure and a chart for a '
    + 'property reel without misleading the viewer'],
  ['graphic-designer', 'Set the kinetic type for an Arabic and English '
    + 'hook: unit, reveal and reading time'],
  ['creative-director', 'Design the logo reveal and sting for the end '
    + 'card of a clinic reel'],
  ['social-media-manager', 'Lay out the vertical reel grid: safe zone, '
    + 'bands, type sizes and margins'],
  ['generation-specialist', 'Brief a looping backdrop clip with a '
    + 'locked camera for text over it'],
  ['film-editor', 'Choose transitions and joins between scenes: cut, '
    + 'dissolve or wipe, with frames and easing'],
  ['creative-director', 'Review the motion graphics for faults: text '
    + 'over a busy plate, blur on the logo hold, flicker'],
  ['graphic-designer', 'Set easing curves and durations for the '
    + 'entrances and exits of the titles'],
];
const SLICE = /^skills\/(motion-design|studio-catalogue)\//;
const NEW = /^skills\/motion-design\/craft-/;

const first3 = ([role, query]) => [...new Set(retrieve({
  services: ['social-content'], role, query, limit: 12 })
  .map((p) => p.path))].slice(0, 3);

test('every question reaches the motion material in the top three', () => {
  for (const a of ASKS) {
    const top = first3(a);
    assert.ok(top.some((p) => SLICE.test(p)), `${a[1]} -> ${top}`);
  }
});

test('most questions reach a new craft file in the top three', () => {
  const n = ASKS.filter((a) => first3(a).some((p) => NEW.test(p))).length;
  assert.ok(n >= 6, `${n} of ${ASKS.length}`);
});

test('the craft files serve every video service', () => {
  for (const s of ['social-content', 'social-campaigns',
    'pictures-and-video', 'website']) {
    const got = retrieve({ services: [s], role: 'graphic-designer',
      query: 'craft lines for a lower third, a counter and a join' });
    assert.ok(got.length > 0, s);
  }
});

test('the sound pages lead for a sound task, not for a title card', () => {
  const lead = (query) => first3(['film-editor', query])
    .filter((p) => p.startsWith('skills/sound-design/')).length;
  assert.equal(lead(ASKS[0][1]), 0);
  assert.ok(lead('Set the loudness and ducking of the sound mix for a '
    + 'clinic reel before export') >= 2);
});
