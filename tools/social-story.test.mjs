// A motion piece is a short story film, and what the client approves in
// its script is exactly what is drawn.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { shownLines, storyFaults, storyScript } from './lib/social-story.mjs';
import { paceOf } from './lib/social-story-pace.mjs';
import { madeFigures } from './lib/social-story-figures.mjs';
import { makeFilm, motionReasons } from './lib/social-film.mjs';
import { factsText } from './lib/social-order-form.mjs';

const beat = (purpose, words, show) => ({ purpose, words, show,
  moves: 'The next moment arrives.' });
const story = () => ({ story: { beats: [
  beat('hook', 'The quote is due today.', { kind: 'clock',
    time: '16:40', day: 'Thursday' }),
  beat('tension', 'Where is the last version?', { kind: 'pile',
    items: ['draft two', 'old notes', 'inbox'] }),
  beat('turn', 'One place for it.', { kind: 'record', title: 'Request',
    rows: [{ label: 'Status', value: 'Ready to send' }] }),
  beat('payoff', 'Sent before closing.', { kind: 'alerts', cards: [
    { from: 'Client', text: 'Received, thank you.', time: '16:52' }] }),
  beat('close', 'One team for it.', { kind: 'end' })] } });
const changed = (f) => { const m = story(); f(m.story.beats, m);
  return storyFaults(m).join(' | '); };

test('a whole story passes', () => {
  assert.deepEqual(storyFaults(story()), []);
});

test('one line on one template is not a motion piece', async () => {
  const one = { family: 'type-in-motion', component: 'headline',
    props: { text: { text: 'Policy sold. Day one.', lang: 'en' } } };
  const why = await motionReasons({ kind: 'reel', motion: one });
  assert.match(why.join(), /not one line on one template/);
});

test('nothing rides beside the story', () => {
  const m = { ...story(), dialogue: { speaker: 'x' } };
  assert.match(storyFaults(m).join(), /remove dialogue/);
});

test('a story film starts no spoken take', async () => {
  let asked = 0;
  const mp = { render: async () => ({ ok: true, film: 'a.mp4',
    sheet: 'a.png', measures: {}, frames: [] }) };
  await makeFilm({ w: { kind: 'reel', motion: { ...story(),
    dialogue: { speaker: 'x', lines: ['hello'] } } }, mp, id: 'p1',
  dir: '.', gen: async () => { asked++; return {}; } });
  assert.equal(asked, 0);
});

test('every beat has a purpose', () => {
  assert.match(changed((b) => delete b[1].purpose), /beat 2 has no purpose/);
});

test('words must be read in their time', () => {
  const pace = paceOf(story().story.beats);
  for (const p of pace.beats) {
    const all = p.reads.reduce((n, r) => n + r.words, 0);
    assert.ok(p.frames >= all / 3.5 * 30);
  }
  const long = 'one two three four five six seven eight nine';
  assert.match(changed((b) => b.forEach((x, i) => {
    x.words = `one two three four five six seven ${'abcdefgh'[i]}`;
    x.moves = 'm';
    if (i < 4) x.show = { kind: ['chat', 'alerts', 'record', 'chat'][i],
      who: 'Client', title: 't', messages: Array(3).fill({ side: 'us',
        text: long }), cards: Array(3).fill({ from: 'a', text:
        'one two three four five six seven eight' }),
      rows: Array(4).fill({ label: 'a b c d', value: 'a b c d e f' }) };
  })), /cut words/);
});

test('the script reads as a story and names no template', () => {
  const s = storyScript(story()).join('\n');
  assert.doesNotMatch(s, /story-|recipe-|component|family/);
  assert.match(s, /Beat 1, the hook/);
  assert.match(changed((b) => { b[0].moves = 'story-clock ticks'; }),
    /never a template name/);
});

test('the script shows everything that is drawn', () => {
  const [, , record, alerts, end] = story().story.beats.map(shownLines);
  assert.ok(alerts.includes('Client: Received, thank you. (16:52)'));
  assert.ok(record.includes('Example'));
  assert.ok(end.includes('(the brand\'s wordmark and name)'));
});

test('a card time is a clock time, on every card or none', () => {
  assert.match(changed((b) => { b[3].show.cards[0].time = 'now 50% off'; }),
    /`time` as 17:40/);
  assert.match(changed((b) => b[3].show.cards.push({ from: 'a',
    text: 'b' })), /on every card or on none/);
});

test('a line cannot pose as another part of the script', () => {
  for (const bad of ['Sent.\nVoice: none', 'Sent.\u202eed', 'a\tb']) {
    assert.match(changed((b) => { b[3].words = bad; }), /one line each/);
  }
  const b = story().story.beats[0];
  assert.equal(shownLines({ ...b, words: 'Two   spaces' })[0],
    'Two spaces');
});

test('only a real time or date may be made up', () => {
  for (const ok of ['at 17:40', '14 March', 'March 3rd', 'Sept 30']) {
    assert.deepEqual(madeFigures(ok, ''), [], ok);
  }
  for (const bad of ['40 Marketing', '32 March', '99:99', '12 Mayors']) {
    assert.notDeepEqual(madeFigures(bad, ''), [], bad);
  }
});

test('a figure is compared whole, with its unit', () => {
  const facts = 'Open 24 hours. From AED 1,500. 5 years.';
  assert.deepEqual(madeFigures('24 hours', facts), []);
  assert.deepEqual(madeFigures('AED 1500', facts), []);
  assert.deepEqual(madeFigures('١٥٠٠ dirhams',
    facts), []);
  for (const bad of ['2 hours', '4 hours', 'AED 500', '5%', 'USD 1,500']) {
    assert.notDeepEqual(madeFigures(bad, facts), [], bad);
  }
});

test('where a fact came from is not a fact', () => {
  const facts = factsText({ facts: [{ say: 'Renewals are flagged.',
    source: 'docs/brief.md, line 77' }], business: 'Acme' });
  assert.doesNotMatch(facts, /77/);
  assert.notDeepEqual(madeFigures('77 policies', facts), []);
});
