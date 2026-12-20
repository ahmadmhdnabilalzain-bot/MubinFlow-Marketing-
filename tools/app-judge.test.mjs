import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseColour, ratio, minRatio } from './app-judge/contrast.mjs';
import { checkTokenContrast } from './app-judge/tokens.mjs';
import { contrastFindings, tapFindings, overflowFindings, rtlFindings,
  a11yFindings, fontFindings, shiftFindings, summarise }
  from './app-judge/checks.mjs';
import { buildPacket, rng } from './app-judge/packet.mjs';

test('black on white is 21:1, grey on white is measured', () => {
  assert.equal(Math.round(ratio(parseColour('#000'), parseColour('#fff'))),
    21);
  const r = ratio(parseColour('#777'), parseColour('#fff'));
  assert.ok(r > 4.4 && r < 4.6);
});

test('oklch and translucent colours are read', () => {
  const c = parseColour('oklch(0.5 0 0 / 40%)');
  assert.equal(c.a, 0.4);
  assert.ok(c.r > 90 && c.r < 110);
});

test('large text needs 3:1, small text 4.5:1', () => {
  assert.equal(minRatio(24, 400), 3);
  assert.equal(minRatio(15, 400), 4.5);
  assert.equal(minRatio(19, 700), 3);
});

test('every shipped token pair reaches AA in light and dark', () => {
  const r = checkTokenContrast();
  assert.ok(r.length >= 30);
  assert.deepEqual(r.filter((x) => !x.ok), []);
});

test('low contrast text fails, good text passes', () => {
  const t = (colour) => ({ sel: 'p', text: 'x', px: 15, weight: 400,
    colour, bg: ['rgb(255, 255, 255)'] });
  assert.equal(contrastFindings([t('rgb(170, 170, 170)')]).length, 1);
  assert.equal(contrastFindings([t('rgb(20, 20, 20)')]).length, 0);
});

test('tap targets: under 24 fails, under 44 warns on phone only', () => {
  const c = [{ sel: 'a', w: 20, h: 20 }, { sel: 'b', w: 40, h: 40 },
    { sel: 'c', w: 44, h: 44 }, { sel: 'd', w: 10, h: 10, inline: true }];
  const phone = tapFindings(c, true);
  assert.deepEqual(phone.map((f) => f.level), ['fail', 'warn']);
  assert.equal(tapFindings(c, false).length, 1);
});

test('horizontal overflow at 360 is a failure', () => {
  const f = overflowFindings({ scrollW: 420 },
    [{ sel: 'div', left: 0, right: 420 }], 360);
  assert.equal(f.length, 2);
  assert.equal(overflowFindings({ scrollW: 360 }, [], 360).length, 0);
});

test('rtl: wrong direction and a left-stuck heading fail', () => {
  const d = { page: { dir: 'ltr', lang: 'en', vw: 360 }, texts: [],
    h1: { left: 16, right: 150, width: 134 } };
  assert.equal(rtlFindings(d).filter((f) => f.level === 'fail').length, 3);
  const ok = { page: { dir: 'rtl', lang: 'ar', vw: 360 }, texts: [],
    h1: { left: 210, right: 344, width: 134 } };
  assert.equal(rtlFindings(ok).length, 0);
});

test('a11y: unnamed control, missing lang and label are caught', () => {
  const f = a11yFindings({ page: { lang: '', main: 1, h1s: 1 },
    controls: [{ sel: 'button', named: false }], images: [{ sel: 'img',
      alt: null }], fields: [{ sel: 'input', labelled: false }],
    headings: [1, 3] });
  assert.equal(f.filter((x) => x.level === 'fail').length, 4);
  assert.equal(f.filter((x) => x.level === 'warn').length, 1);
});

test('fonts: an unloaded app face is a failure, a fallback is not', () => {
  const need = [{ name: 'Inter', family: /inter/i, test: /[A-Za-z]/ }];
  const texts = [{ text: 'Hello', family: 'inter, sans-serif' }];
  assert.equal(fontFindings([], texts, need).length, 1);
  assert.equal(fontFindings([{ family: 'inter', status: 'loaded' }],
    texts, need).length, 0);
  assert.equal(fontFindings([{ family: 'inter Fallback', status: 'error' }],
    [], need).length, 0);
});

test('layout shift thresholds and summary', () => {
  assert.equal(shiftFindings(0.2)[0].level, 'fail');
  assert.equal(shiftFindings(0.05)[0].level, 'warn');
  assert.equal(shiftFindings(0).length, 0);
  assert.deepEqual(summarise([{ level: 'fail' }, { level: 'warn' }]),
    { fail: 1, warn: 1 });
});

test('the packet is blind, seeded and keeps a private key', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'packet-'));
  const [o, l, out1, out2] = ['o', 'l', 'p1', 'p2'].map((d) => {
    const p = path.join(tmp, d); fs.mkdirSync(p); return p; });
  for (const n of ['home', 'orders', 'brief']) {
    fs.writeFileSync(path.join(o, `${n}.png`), 'ours-' + n);
    fs.writeFileSync(path.join(l, `${n}.png`), 'theirs-' + n);
  }
  fs.writeFileSync(path.join(o, 'only-ours.png'), 'x');
  assert.equal(buildPacket({ ours: o, leaders: l, out: out1, seed: 7 })
    .pairs, 3);
  buildPacket({ ours: o, leaders: l, out: out2, seed: 7 });
  const k1 = fs.readFileSync(path.join(out1, 'key.private.json'), 'utf8');
  assert.equal(k1, fs.readFileSync(path.join(out2, 'key.private.json'),
    'utf8'));
  const packet = fs.readFileSync(path.join(out1, 'packet.json'), 'utf8');
  assert.ok(!/ours|theirs|home|orders/.test(packet));
  assert.ok(fs.existsSync(path.join(out1, 'rubric.md')));
  assert.notEqual(rng(1)(), rng(2)());
  assert.throws(() => buildPacket({ ours: o, leaders: tmp + '/p1',
    out: tmp + '/x' }), /same file name/);
});
