// LEDGER 4yz: a social piece is made in the languages the order's brief
// asks for, and in English alone when it says nothing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/ts-load.mjs';
import { filmLanguageFaults, languagesOf, onlyAsked }
  from './lib/social-languages.mjs';
import { gateCopy } from './lib/social-order-text.mjs';
const { OWN, openOwnOrder } = await import('./lib/social-own-order.mjs');
const { socialOrderWiring } = await import(
  './lib/social-order-wiring.mjs');
const { standIns } = await import('./lib/social-rehearsal-standins.mjs');
const { fileRecords } = await import(
  '../packages/worker-service/src/records.ts');
const { ownScreens } = await import('./lib/social-own-brand.mjs');
const { guidesFor } = await import('./lib/social-guides.mjs');
const { rulesFor, loopWriter } = await import('./lib/social-loop.mjs');
const { layoutTask } = await import('./lib/social-layout-brief.mjs');
const { designFaults, normaliseDesign } = await import(
  './lib/social-design-spec.mjs');

const { client: C, order: O } = OWN;
const FORMS = ['a post (kind post)', 'a carousel (kind carousel)',
  'a reel with `motion`', 'a reel with `film`'];
const NO_ARABIC = /arabic|[\u0600-\u06FF]/i;

/** One static, carousel, motion and cinematic piece through the real
 * seams on the stand-ins; `languages` undefined is a silent brief. */
async function made(languages, mix = { static: 1, carousel: 1, motion: 1,
  cinematic: 1 }) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'lang-'));
  const records = fileRecords(path.join(folder, 'records'));
  await openOwnOrder(records);
  const key = `${C}/${O}`;
  if (languages) {
    const f = await records.get('social-facts', key);
    await records.put('social-facts', key, { ...f,
      brief: { ...f.brief, languages } });
    // no filed screen has an Arabic twin: an Arabic order shows none
    const b = await records.get('social-brand', key);
    await records.put('social-brand', key, { ...b, screens: [] });
  }
  const fakes = standIns();
  const gate = [];
  const { ports } = await socialOrderWiring({ records, base: folder,
    jobsRoot: path.join(folder, 'jobs'), model: 'stand-in',
    agents: fakes.agents, pictures: fakes.pictures, motion: fakes.motion,
    genPorts: async () => fakes.film, describe: fakes.describe,
    arabicGate: async (lines) => { gate.push(lines.length);
      return { approved: true, lines, record: {} }; },
    catalogue: 'CATALOGUE', designer: fakes.designer });
  process.env.MARKETING_ZIPS_DIR = path.join(folder, 'zips');
  const count = Object.values(mix).reduce((a, x) => a + x, 0);
  const set = await ports.makeSet(C, O, count, '2026-12-23T06:00:00Z',
    '2026-12-28', mix);
  assert.equal(set.ok, true, set.message);
  const sent = await ports.deliver(C, O, set.pieces);
  assert.equal(sent.ok, true, sent.message);
  const all = fs.readdirSync(folder, { recursive: true }).map(String);
  return { pieces: set.pieces, gate, all };
}

const arFiles = (r) => r.all.filter((f) => /-ar(-\w+)?\.|\.arabic/.test(f));

test('the brief decides, English alone when it says nothing', () => {
  assert.deepEqual(languagesOf({}), ['en']);
  assert.deepEqual(languagesOf(undefined), ['en']);
  for (const l of [['en'], ['ar'], ['en', 'ar']]) {
    assert.deepEqual(languagesOf({ languages: l }), l);
  }
  for (const bad of [[], ['fr'], ['ar', 'en'], 'en', null]) {
    assert.throws(() => languagesOf({ languages: bad }), /must be/);
  }
});

test('a silent brief: every form in English, no Arabic anywhere',
  async () => {
    const r = await made();
    assert.equal(r.pieces.length, 4);
    for (const p of r.pieces) {
      assert.deepEqual(Object.keys(p.caption), ['en'], p.id);
    }
    assert.deepEqual(r.gate, []);
    assert.deepEqual(arFiles(r), []);
  });

test('a brief that asks for Arabic still gets both', async () => {
  const r = await made(['en', 'ar']);
  for (const p of r.pieces) {
    assert.ok(p.caption.en && p.caption.ar, p.id);
  }
  assert.ok(r.gate.length >= 4);
  assert.ok(r.all.some((f) => f.endsWith('p1-ar.png')
    || f.endsWith('p2-ar.png')));
});

test('an Arabic-only order: the Arabic picture is the main one',
  async () => {
    const r = await made(['ar'], { static: 1, carousel: 1 });
    for (const p of r.pieces) {
      assert.deepEqual(Object.keys(p.caption), ['ar'], p.id);
      assert.ok(p.files.includes(`${p.id}.png`));
      assert.ok(!p.files.some((f) => f.includes('-ar')), p.files.join());
    }
    assert.ok(r.gate.length >= 2);
    assert.equal(normaliseDesign({ loop: { line: { ar: 'ا' } } },
      ['ar']).loop.line, 'ا');
    assert.deepEqual(await designFaults({ copy: { ar: { headline: 'x' } } },
      { languages: ['ar'] }), []);
  });

test('a lost language is refused, an unasked one taken out', () => {
  assert.throws(() => gateCopy({ kind: 'post', caption: { en: 'x' } },
    ['en', 'ar']), /no Arabic caption/);
  const w = onlyAsked({ caption: { en: 'a', ar: 'b' }, design: {
    copy: { en: {}, ar: {} }, slides: [{ en: {}, ar: {} }] } }, ['en']);
  assert.ok(!JSON.stringify(w).includes('"ar"'));
  assert.equal(filmLanguageFaults({ film: { speaker: { voice: {
    language: 'ar' } } } }, ['en']).length, 1);
});

test('the prompts of an English order never mention Arabic', async () => {
  const brief = { business: 'B', goals: 'brand awareness' };
  let task = '';
  const ask = async (c) => { task = c.task;
    return { text: '[]', model: c.model }; };
  await assert.rejects(loopWriter(ask)(brief, ['2026-12-28'], 'instagram',
    '', [], FORMS), /review held/);
  assert.match(task, /You write social posts/);
  assert.doesNotMatch(task, NO_ARABIC);
  const own = rulesFor(['en']) + guidesFor(FORMS, brief) + layoutTask({
    brief, kind: 'post', frames: [{ en: { headline: 'x' } }],
    height: 1350, screens: [] });
  assert.doesNotMatch(own, NO_ARABIC);
  assert.doesNotMatch(own, /"ar"/);
  const both = rulesFor(['en', 'ar']) + guidesFor(FORMS, { ...brief,
    languages: ['en', 'ar'] });
  assert.match(both, /Modern Standard Arabic/);
  assert.match(both, /`dub`/);
});

test('English takes every screen; Arabic only those with a twin', () => {
  const en = ownScreens('Insurance Brokers');
  assert.ok(en.length > 0);
  assert.ok(en.every((s) => !s.fileAr));
  assert.deepEqual(ownScreens('Insurance Brokers', ['en', 'ar']), []);
});
