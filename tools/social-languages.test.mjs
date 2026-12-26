// LEDGER 5bf: a social piece is made in the languages the client chose;
// with no answer nothing is made.
import path from 'node:path';
import os from 'node:os';
import { scratchFolder } from './lib/scratch-folder.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { C, O, orderIn } from './lib/social-lang-cases.mjs';
import { filmLanguageFaults, languagesOf, onlyAsked }
  from './lib/social-languages.mjs';
import { gateCopy } from './lib/social-order-text.mjs';
const { screensOf } = await import('./lib/social-order-folder.mjs');
const { guidesFor } = await import('./lib/social-guides.mjs');
const { rulesFor, loopWriter } = await import('./lib/social-loop.mjs');
const { layoutTask } = await import('./lib/social-layout-brief.mjs');
const { designFaults, normaliseDesign } = await import(
  './lib/social-design-spec.mjs');

const FORMS = ['a post (kind post)', 'a carousel (kind carousel)',
  'a reel with `motion`', 'a reel with `film`'];
const NO_ARABIC = /arabic|[\u0600-\u06FF]/i;

/** One static, carousel, motion and cinematic piece through the real
 * seams on the stand-ins; `languages` undefined is a silent brief. */
async function made(languages, mix = { static: 1, carousel: 1, motion: 1,
  cinematic: 1 }) {
  const r = await orderIn(languages);
  const pieces = await r.make(mix);
  const sent = await r.ports.deliver(C, O, pieces);
  assert.equal(sent.ok, true, sent.message);
  const all = fs.readdirSync(r.folder, { recursive: true }).map(String);
  return { pieces, gate: r.gate, all };
}

const arFiles = (r) => r.all.filter((f) => /-ar(-\w+)?\.|\.arabic/.test(f));

test('the brief decides, and a silent one is refused (5bf)', () => {
  assert.throws(() => languagesOf({}), /no language answer/);
  assert.throws(() => languagesOf(undefined), /no language answer/);
  for (const l of [['en'], ['ar'], ['en', 'ar']]) {
    assert.deepEqual(languagesOf({ languages: l }), l);
  }
  for (const bad of [[], ['fr'], ['ar', 'en'], 'en', null]) {
    assert.throws(() => languagesOf({ languages: bad }), /must be/);
  }
});

test('English only: every form in English, no Arabic anywhere',
  async () => {
    const r = await made(['en']);
    assert.equal(r.pieces.length, 4);
    assert.ok(r.pieces.length > 0);
    for (const p of r.pieces) {
      assert.deepEqual(Object.keys(p.caption), ['en'], p.id);
    }
    assert.deepEqual(r.gate, []);
    assert.deepEqual(arFiles(r), []);
  });

test('a brief that asks for Arabic still gets both', async () => {
  const r = await made(['en', 'ar']);
  assert.ok(r.pieces.length > 0);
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
    assert.ok(r.pieces.length > 0);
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
  const brief = { languages: ['en'], business: 'B', goals: 'brand awareness' };
  let task = '';
  const ask = async (c) => { task = c.task;
    return { text: '[]', model: c.model }; };
  const write = loopWriter(ask, { folder: scratchFolder() });
  await assert.rejects(write(brief, ['2026-12-28'], 'instagram',
    '', [], FORMS), /review held/);
  assert.match(task, /You write social posts/);
  assert.doesNotMatch(task, NO_ARABIC);
  const own = rulesFor(['en']) + guidesFor(FORMS, brief) + layoutTask({
    brief, kind: 'post', languages: ['en'],
    frames: [{ en: { headline: 'x' } }],
    height: 1350, screens: [] });
  assert.doesNotMatch(own, NO_ARABIC);
  assert.doesNotMatch(own, /"ar"/);
  const both = rulesFor(['en', 'ar']) + guidesFor(FORMS, { ...brief,
    languages: ['en', 'ar'] });
  assert.match(both, /Modern Standard Arabic/);
  assert.match(both, /`dub`/);
});

test('English takes every screen; Arabic only those with a twin', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'screens-'));
  const ids = ['a', 'b', 'b-ar'];
  fs.writeFileSync(path.join(dir, 'screens.json'),
    JSON.stringify(ids.map((id) => ({ id, label: `label ${id}` }))));
  const order = { screenAssets: ids.map((id) => ({ id,
    file: path.join(dir, `${id}.png`) })) };
  assert.deepEqual(screensOf(order, ['en']).map((s) => s.id), ['a', 'b']);
  assert.deepEqual(screensOf(order, ['en', 'ar']).map((s) => s.label),
    [{ en: 'label b', ar: 'label b-ar' }]);
});

test('an Arabic order files no screen without an Arabic twin',
  async () => {
    const r = await orderIn(['en', 'ar']);
    const facts = JSON.stringify(await r.records.get('social-facts',
      `${C}/${O}`));
    const brand = await r.records.get('social-brand', `${C}/${O}`);
    assert.deepEqual(brand.screens, []);
    assert.doesNotMatch(facts, /A real screen of the/);
    const en = await orderIn(['en']);
    assert.ok((await en.records.get('social-brand', `${C}/${O}`))
      .screens.length > 0);
  });
