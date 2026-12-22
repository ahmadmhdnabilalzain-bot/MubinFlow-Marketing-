// What the film must be beyond its words: true by its own dates, ending
// on what to do next, filling the screen, never standing still.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { shownLines, storyFaults } from './lib/social-story.mjs';
import { actionFaults, answerFaults } from './lib/social-story-truth.mjs';
import { coverage, fillFault, longestStill, stillFault }
  from './lib/social-story-look.mjs';
import { soundsOf, storyComposition } from './lib/social-story-comp.mjs';
import { paceOf } from './lib/social-story-pace.mjs';

const beat = (purpose, words, show) => ({ purpose, words, show,
  moves: 'The next moment arrives.' });
const thread = (who, ...m) => ({ kind: 'chat', who,
  messages: m.map(([side, text]) => ({ side, text })) });

// planted: the film says cover ends tonight, and the reply says yes
const planted = (reply) => [
  beat('hook', "Your client's car insurance ends tonight.",
    thread('Client', ['them', "Is my car insured for tomorrow's school "
      + 'run?'])),
  beat('payoff', 'A clear answer.', thread('Client', ['us', reply]))];

test('a yes the film itself contradicts is refused', () => {
  assert.match(answerFaults(planted('Yes. Renew tonight with this link.'))
    .join(), /"Yes\. Renew tonight.*is not true/);
  assert.deepEqual(answerFaults(planted('Not yet. Renew tonight and you '
    + 'are.')), []);
});

const FACTS = 'Records in one system. Book a demo of Acme, set up for you.';

test('the close says what to do next in the brand\'s own words', () => {
  const end = (action) => [beat('close', 'Acme.', { kind: 'end', action })];
  assert.match(actionFaults(end(undefined), FACTS).join(),
    /nothing to do next.*Book a demo of Acme/);
  assert.match(actionFaults(end('Buy now today'), FACTS).join(),
    /not in the brief's own words/);
  assert.deepEqual(actionFaults(end('Book a demo of Acme'), FACTS), []);
  assert.deepEqual(actionFaults(end(undefined), 'One system.'), []);
});

const JOINED = { kind: 'systems', systems: [
  { name: 'Quotes', note: 'On its own' }, { name: 'CRM', note: 'Leads' }],
one: { name: 'Acme', rows: [{ label: 'Sales', value: 'Leads and quotes' },
  { label: 'Finance', value: 'Insurer statements' }] } };
const merged = () => [
  beat('hook', 'Quotes here. Clients there.', { ...JOINED, one: undefined }),
  beat('tension', 'The link is you.', { kind: 'pile',
    items: ['one sheet', 'two sheet', 'old sheet'] }),
  beat('turn', 'Or one system.', JOINED),
  beat('payoff', 'Your customers get an app.', { kind: 'app',
    title: 'Your app', items: ['Start a claim', 'See your cover'] }),
  beat('close', 'Run the business.', { kind: 'end' })];

test('systems becoming one, and the app, are shown in the script', () => {
  const beats = merged();
  assert.deepEqual(storyFaults({ story: { beats } }), []);
  assert.ok(shownLines(beats[0]).includes('CRM: Leads'));
  assert.ok(shownLines(beats[2]).includes('Sales: Leads and quotes'));
  assert.ok(shownLines(beats[3]).includes('Start a claim'));
});

test('the film stands in one picture and the camera travels', () => {
  const comp = storyComposition({ beats: merged() }, { plate: 'p.png' });
  const [ground] = comp.tracks[0].clips;
  assert.equal(ground.props.source, 'plate');
  assert.equal(comp.joins, undefined);
  const art = comp.tracks[1].clips;
  assert.ok(art.every((c, i) => !i || c.from <= art[i - 1].to + 1));
  assert.ok(art.slice(0, -1).some((c) => c.props.exitX > 0));
  const heads = comp.tracks[2].clips;
  assert.ok(heads.every((c, i) => !i || c.from > heads[i - 1].to));
  const events = soundsOf(merged(), paceOf(merged())).map((e) => e.event);
  assert.ok(events.every(Boolean) && events.includes('hit'));
});

// half-size still: 540 by 960 grey, with a light block on the dark
const still = (boxes) => {
  const f = Buffer.alloc(540 * 960, 20);
  for (const [y0, y1] of boxes) {
    for (let y = y0; y < y1; y++) f.fill(200, y * 540 + 33, y * 540 + 500);
  }
  return f;
};

test('a half-empty screen is refused in words', () => {
  const bare = still([]);
  const full = coverage(still([[140, 620]]), bare);
  const top = coverage(still([[140, 330]]), bare);
  assert.ok(full > 0.9 && top < 0.45, `${full} ${top}`);
  assert.deepEqual(fillFault(full, 1), []);
  assert.match(fillFault(top, 2).join(), /beat 2.*two thirds/);
});

test('a screen that stands still is refused', () => {
  const frame = (k) => Buffer.alloc(100, k);
  const held = [0, 60, 120, ...Array(12).fill(120), 0].map(frame);
  assert.equal(longestStill(held), 2.4);
  assert.match(stillFault(2.4).join(), /stands still for 2\.4 seconds/);
  const moving = Array.from({ length: 20 }, (_v, i) => frame(i * 12));
  assert.equal(longestStill(moving), 0);
});

const { apart } = await import(
  '../packages/studio/src/families/story/systems.ts');
const NAMES = ['Quotation system', 'CRM', 'ERP', 'Payroll', 'Spreadsheets',
  'Email', 'WhatsApp'];

for (const n of [3, 5, 7]) {
  test(`${n} separate systems are all shown, none over another`, () => {
    const systems = NAMES.slice(0, n).map((name) => ({ name }));
    const beats = merged();
    beats[0].show = { kind: 'systems', systems };
    beats[2].show = { ...JOINED, systems };
    assert.deepEqual(storyFaults({ story: { beats } }), []);
    assert.ok(systems.every((x) => shownLines(beats[0]).includes(x.name)));
    const rects = apart(n);
    assert.equal(rects.length, n);
    for (const [i, a] of rects.entries()) {
      assert.ok(a.x >= 65 && a.x + a.w <= 1015 && a.y + a.h <= 1248);
      for (const b of rects.slice(i + 1)) {
        assert.ok(a.y + a.h <= b.y || b.y + b.h <= a.y
          || a.x + a.w <= b.x || b.x + b.w <= a.x);
      }
    }
  });
}
