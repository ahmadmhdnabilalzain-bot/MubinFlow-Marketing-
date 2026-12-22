// LEDGER 4yz: every later way into a piece keeps to the order's
// languages too: the client's script edit, the senior's rework, and
// the writer's other words.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { C, O, orderIn } from './lib/social-lang-cases.mjs';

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
      ? { ok: false, reasons: ['once more'] } : { ok: true };
    f.agents.repair = async (_b, p) => dubbed(p);
  });
  const [p] = await r.make(MIX);
  await r.ports.senior(C, O, p);
  assert.ok(reads >= 1);
  assert.equal(r.written(p.id).motion.props.text.lang, 'en');
});
