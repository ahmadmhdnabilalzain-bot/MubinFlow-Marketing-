// Every comment on a returned copy can be answered (first paid site, 22
// December): the code carried a client line word for word that three
// reviewers refused, and never let the home page's English change, so
// the same comments would have come back for ever.
import test from 'node:test';
import assert from 'node:assert/strict';
import { copyWordHits } from './lib/site-copy-gates.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { peopleWordsIn } from './lib/site-people-words.mjs';
import { lineOf } from './lib/site-filed.mjs';
import { revisedLines } from './lib/site-return-lines.mjs';
import { withLineRules } from './lib/site-return-line-faults.mjs';
import { withFixed } from './lib/site-copy-fixed.mjs';
import { SOURCE } from '../docs/briefs/site-v3-client/source.js';
import { FACTS } from './lib/site-testkit.mjs';

const foot = ['made', 'licence', 'copyright'].map((k) =>
  SOURCE.en.footer[k]);
const F = { ...FACTS, footer: { lines: foot } };
const both = (en, ar) => ({ en, ar });
const HOME = { about: { heading: both('Who we are', 'من نحن'),
  text: both('We build systems.', 'نبني الأنظمة.') },
products: [{ product: 'MubinFlow - Marketing', line: both(
  'AI specialists make your posts.',
  'متخصصو الذكاء الاصطناعي يعدون منشوراتكم.') }],
closing: { heading: both('Talk to us', 'تحدثوا إلينا') } };

test('software is never written as people', () => {
  assert.equal(peopleWordsIn('AI specialists make your posts'),
    'AI specialists');
  assert.ok(peopleWordsIn('يتولى متخصصون في الذكاء الاصطناعي إعدادها'));
  assert.equal(peopleWordsIn('Our smart system makes your posts'), null);
  assert.equal(peopleWordsIn('يتولى نظامنا الذكي إعداد منشوراتكم'), null);
  assert.equal(lineOf(F, 'MubinFlow - Marketing'), null);
  assert.ok(lineOf(F, 'MubinFlow - Insurance Brokers'));
});

test('words that read as people are a note, not a point', () => {
  const of = withLineRules(F, { home: HOME, pages: [] }, new Map());
  assert.doesNotMatch((of.get('home') ?? []).map((x) => x.text).join(' '),
    /human experts/);
  assert.match(copyWordHits('AI specialists make your posts.')
    .map((h) => h.why).join(), /human experts/);
});

test('a point about the home sections changes both languages', async () => {
  const seat = async () => JSON.stringify({ lines: [{ id: 'line-1',
    en: 'Our smart system makes your posts.',
    ar: 'يتولى نظامنا الذكي إعداد منشوراتكم.' }] });
  const ctx = { cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'fix-')),
    seat };
  const { build, group } = await revisedLines(ctx, F, 'home', HOME,
    [{ id: 'p', text: 'reads as people' }], 3);
  assert.deepEqual(group.check(group.lines), []);
  const now = build(group.lines);
  assert.equal(now.products[0].line.en,
    'Our smart system makes your posts.');
  assert.equal(now.about.text.en, HOME.about.text.en);
});

test('one button, one label; the contact page has the app\'s too', () => {
  const app = 'client-app: SITE_APP_URL';
  const act = (en, destination) => ({ label: both(en, en), destination });
  const page = (p, callsToAction) => ({ path: p, heading: p, text: {
    en: { body: 'x' }, ar: { body: 'x' } }, evidence: [], callsToAction });
  const out = withFixed(F, { claimsList: [], pages: [
    page('/', [act('Book', '/contact?product=a#form'), act('Start A', app)]),
    page('/marketing', [act('Start', app)]),
    page('/contact', [act('Send', '/contact#form')])] });
  const labels = (p) => out.pages.find((x) => x.path === p).callsToAction
    .map((c) => c.label.en);
  assert.deepEqual(labels('/marketing'), ['Start A']);
  assert.deepEqual(labels('/contact'), ['Send', 'Start A']);
});
