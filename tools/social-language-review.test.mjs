// LEDGER 4yz: every later way into a piece keeps to the order's
// languages too: the client's script edit, the senior's rework, and
// the writer's other words.
import { SEAT_YES } from './lib/seat-yes.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { C, O, orderIn } from './lib/social-lang-cases.mjs';
import { strayArabic } from './lib/social-languages.mjs';

const MIX = { static: 0, carousel: 0, motion: 1, cinematic: 0 };
const dubbed = (p) => ({ ...p, motion: { ...p.motion, props: {
  ...p.motion.props, text: { ...p.motion.props.text, lang: 'ar' } } } });
const NOT_ASKED = /not a language of this order/;

test('a client\'s script edit cannot bring in another language',
  async () => {
    const r = await orderIn(['en'], (f) => {
      f.agents.revise = async (_b, p) => dubbed(p);
    });
    const [p] = await r.make(MIX);
    const script = r.written(p.id).adScript ?? p.script;
    const out = await r.ports.checkScript(C, O, p, script?.en ?? 'One');
    assert.equal(out.ok, false);
    assert.match(out.reasons.join(), NOT_ASKED);
    assert.equal(r.written(p.id).motion.props.text.lang, 'en');
  });

test('the senior rework cannot bring in another language', async () => {
  let reads = 0;
  const r = await orderIn(['en'], (f) => {
    f.agents.seat = async () => ++reads === 1
      ? { ok: false, reasons: ['once more'] } : SEAT_YES;
    f.agents.repair = async (_b, p) => dubbed(p);
  });
  const [p] = await r.make(MIX);
  await r.ports.senior(C, O, p);
  assert.ok(reads >= 1);
  assert.equal(r.written(p.id).motion.props.text.lang, 'en');
});

const AR = 'فريق';
const PLANTS = {
  'motion.props.text.text': (p) => p.motion && { ...p, motion: {
    ...p.motion, props: { ...p.motion.props,
      text: { ...p.motion.props.text, text: AR } } } },
  'film.shots.1.scene': (p) => p.film && { ...p, film: { ...p.film,
    shots: p.film.shots.map((s, i) => i ? { ...s, scene: AR } : s) } },
  'design.overlay.0.text': (p) => p.design && { ...p, design: {
    ...p.design, overlay: [{ layer: 'circle', anchor: 'middle-end',
      text: AR }] } },
};

for (const [at, plant] of Object.entries(PLANTS)) {
  test(`stray Arabic in ${at} goes back to the writer`, async () => {
    let clean;
    const told = [];
    const r = await orderIn(['en'], (f) => {
      const write = f.agents.write;
      f.agents.write = async (...a) => (await write(...a)).map((p) => {
        const bad = plant(p);
        if (bad) clean = p;
        return bad || p;
      });
      f.agents.repair = async (_b, _p, why) => {
        told.push(...why);
        return structuredClone(clean);
      };
    });
    const [p] = await r.make({ static: at.startsWith('design') ? 1 : 0,
      carousel: 0, motion: at.startsWith('motion') ? 1 : 0,
      cinematic: at.startsWith('film') ? 1 : 0 });
    assert.match(told.join(), new RegExp(`${at.replaceAll('.', '\\.')}`
      + ' holds Arabic'));
    assert.doesNotMatch(JSON.stringify(r.written(p.id)), /[\u0600-\u06FF]/);
    assert.deepEqual(r.gate, []);
  });
}

test('an ad script\'s Arabic is a fault in English, not in Arabic', () => {
  const w = { adScript: { hook: AR }, design: { notes: AR } };
  assert.deepEqual(strayArabic(w, ['en']).map((x) => x.split(' ')[0]),
    ['adScript.hook']);
  assert.deepEqual(strayArabic(w, ['en', 'ar']), []);
});
