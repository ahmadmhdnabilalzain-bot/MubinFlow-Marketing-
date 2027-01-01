// The built opening page the director has not read is kept (LEDGER 5dp):
// the next build puts that same page to the director and buys no other.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { buildMaker } from './lib/website-build-maker.mjs';
import { openGate } from './lib/pre-make.mjs';
import { config, stepAsk } from './lib/gen-loop-testkit.mjs';
import { scratch } from './lib/interaction-testkit.mjs';
import { noAnswer } from './lib/seat-silence.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

const T0 = Date.parse('2027-01-01T09:00:00.000Z');
const concept = { id: 'card-x', centralIdea: 'one idea', palette: ['112233'],
  layout: ['hero'], heroTreatment: 'glass', lookAndFeel: 'calm' };
const read = () => ({ body: { landingConcepts: [concept] } });
const WORDS = 'Frames are fitted by hand in Al Ain, so each pair sits well '
  + 'on your face. Visit the workshop, try the shapes in daylight and '
  + 'leave with glasses that are adjusted while you wait, at no extra '
  + 'charge, by the person who made them for you.';
const page = (n) => '<!doctype html><html lang="en" dir="ltr"><head><title>'
  + 'Ghaf eyewear made for your face in Al Ain</title></head><body><main>'
  + `<h1>Frames made for your face</h1><p>${WORDS}</p><p>Take ${n}.</p>`
  + '</main></body></html>';
const planned = { ok: true, record: { calls: [] }, plan: {
  picked: 'i1', ideas: [{ id: 'i1', does: 'press the frame', answers:
    'the workshop opens', sources: [] }], plan: {}, tool: {}, parts: [],
  used: [], behaviours: [{ id: 'o', trigger: 'press', target: 'main' }] } };

/** Builds of one order; the director gives nothing until `heard`. */
function builds(t) {
  const { ctx, dir } = scratch(t);
  const shot = path.join(dir, 'shot.png');
  fs.writeFileSync(shot, Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  const seen = { pages: 0, looks: 0, heard: false, score: 95 };
  const draft = stepAsk(async () => ({ costUsd: 0,
    text: page(seen.pages += 1) }));
  const ask = async (r) => {
    const say = (text) => ({ costUsd: 0, text });
    if (r.task.startsWith('Rule on')) {
      return say(ruled('Show the hand fitting the frame.', false));
    }
    if (r.task.startsWith('Say whether you have')) {
      return say(had('I have it.'));
    }
    if (!r.task.startsWith('These are frames')) return draft(r);
    seen.looks += 1;
    if (!seen.heard) throw noAnswer('the director gave no answer');
    return { costUsd: 0, text: JSON.stringify({ words: 'It answers the '
      + 'press.', score: seen.score, adjustments: seen.score > 90 ? []
      : [{ what: 'flat', where: 'press', rule: 'idea' }] }) };
  };
  const build = () => buildMaker({ live: true, ask, read, premake: openGate(),
    jobsRoot: dir, loop: config(false), clip: async () => [],
    qa: async () => [], harden: false, interaction: async () => planned,
    film: async () => [shot], interact: async () => [] })(ctx)
    .catch((e) => ({ ok: false, message: e.message }));
  const talk = () => fs.readdirSync(dir, { recursive: true })
    .filter((f) => f.endsWith(path.join('interaction-trial', 'talks.json')))
    .flatMap((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))
    .at(0);
  return { build, seen, dir, talk };
}

test('a director not heard: the next build reads that page, buys none',
  async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: T0 });
    const { build, seen, dir } = builds(t);
    assert.equal((await build()).ok, false);
    assert.equal(seen.pages, 1, 'one page, and no repair while unread');
    t.mock.timers.setTime(T0 + 11 * 60_000);
    seen.heard = true;
    const got = await build();
    assert.ok(got.records, got.message);
    assert.equal(seen.pages, 1, 'nothing bought a second time');
    const built = fs.readFileSync(path.join(dir, 'build', 'index.html'),
      'utf8');
    assert.match(built, /Take\s+1\./, 'that page is the one that went on');
  });

test('a page made on the ruling, director not heard: read later, not '
  + 'written off', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: T0 });
  const { build, seen, talk } = builds(t);
  Object.assign(seen, { heard: true, score: 70 });
  await build();
  assert.equal(talk().state, 'confirmed');
  assert.ok(!talk().acted, 'ruled, no page yet meets it');
  const first = seen.pages;
  seen.heard = false;
  t.mock.timers.setTime(T0 + 11 * 60_000);
  const mute = await build();
  const bought = seen.pages;
  assert.equal(mute.ok, false);
  assert.equal(bought, first + 1, 'one page on the ruling, no repair');
  for (const min of [80, 500]) {
    t.mock.timers.setTime(T0 + min * 60_000);
    await build();
    assert.equal(seen.pages, bought, 'silence buys no page');
  }
  const tries = talk().turns.filter((x) => x.text
    === 'A try at the ruled work begins.').length;
  assert.equal(tries, 1, 'silence costs the maker no try');
  Object.assign(seen, { heard: true, score: 95 });
  t.mock.timers.setTime(T0 + 900 * 60_000);
  const got = await build();
  assert.equal(seen.pages, bought, 'no page is bought a second time');
  assert.ok(talk().acted, 'the director\'s yes on that page closes it');
  assert.ok(got.records, got.message);
});
