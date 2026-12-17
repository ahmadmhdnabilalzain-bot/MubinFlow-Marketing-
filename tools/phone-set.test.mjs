// The phone as a person scrolls it, for ours and for a reference
// (LEDGER 4nt): one builder, the same shape of set on both sides, and a
// set given to one side only is refused by the judge's own check.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { gatherLive } from './lib/live-gather.mjs';
import {
  buildPhoneSet, oursPhoneSet, refPhoneSet,
} from './lib/phone-set.mjs';
import { evidenceOf } from './lib/visual-floor.mjs';

register();
const m = await import('../packages/marketing/src/marketing/index.ts');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'phone-set-'));
const PARTS = [['viewport', 'screen 1 of 2'], ['viewport', 'screen 2 of 2'],
  ['strip', 'Tiers'], ['fold', 'Receipt']];

/** A capture folder of ours, as capture.mjs --scroll-set writes it. */
function oursDir(withSet = true) {
  const d = tmp();
  fs.mkdirSync(path.join(d, 'scroll'));
  const parts = PARTS.map(([kind, label], n) => {
    const file = `scroll/phone-0${n + 1}-${kind}.png`;
    fs.writeFileSync(path.join(d, file), `o${n}`);
    return { kind, file, at: n * 800, label };
  });
  fs.writeFileSync(path.join(d, 'manifest.json'), JSON.stringify({
    views: [{ size: 'desktop' }, { size: 'phone', ...(withSet
      ? { scroll: { parts } } : {}) }] }));
  return d;
}

/** An evidence entry of a reference whose set is on disk under `root`. */
function refEntry(root, id, withSet = true) {
  const list = PARTS.map(([kind, label], n) => {
    const rel = `lab/t/${id}/0${n + 1}-${kind}.png`;
    fs.mkdirSync(path.join(root, path.dirname(rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), `r${n}`);
    return { kind, label, path: rel };
  });
  return { id, aspects: { phone: { pictures: list.map((x) => x.path),
    ...(withSet ? { phoneSet: list } : {}) } } };
}

test('ours and a reference are built by the same builder', () => {
  const root = tmp();
  const ours = oursPhoneSet(oursDir());
  const ref = refPhoneSet(refEntry(root, 'r1'),
    (p) => path.join(root, p));
  const shape = (s) => s.parts.map((p) => [p.kind, p.label]);
  assert.deepEqual(shape(ours), shape(ref));
  assert.deepEqual(shape(ours).map((x) => x[0]),
    ['viewport', 'viewport', 'strip', 'fold']);
  assert.ok(ours.parts.every((p) => p.file.bytes instanceof Uint8Array));
});

test('a capture made without --scroll-set holds no set', () => {
  assert.equal(oursPhoneSet(oursDir(false)), null);
  assert.equal(refPhoneSet({ id: 'x', aspects: {} }, () => null), null);
});

test('a part that is listed but not on disk is an error', () => {
  const root = tmp();
  const e = refEntry(root, 'r1');
  assert.throws(() => refPhoneSet(e, () => null), /not on this machine/);
  assert.throws(() => buildPhoneSet([{ kind: 'wide', label: '',
    file: '/x' }]), /kind wide/);
});

/** What the judge is given for ours and one reference, both read. */
async function given(oursHas, refHas) {
  const root = tmp();
  const refDir = tmp();
  const dir = oursDir(oursHas);
  const probe = tmp();
  fs.writeFileSync(path.join(probe, 'facts.json'), JSON.stringify({
    phoneWidths: [{ width: 390, overflow: false }] }));
  fs.writeFileSync(path.join(probe, 'phone-390-first.png'), 'p');
  const e = refEntry(root, 'ref-a', refHas);
  const env = { MF_VISUAL_EVIDENCE: path.join(root, 'ev.json') };
  fs.writeFileSync(env.MF_VISUAL_EVIDENCE, JSON.stringify({ entries: [e] }));
  const g = await gatherLive({ ids: ['ref-a'], m, root, refDir, env,
    ours: { capture: dir, probe }, aspects: ['phone'] });
  return g.phone;
}

test('both sides are given the set the same way', async () => {
  const p = await given(true, true);
  assert.ok(p.ours.set && p.refs['ref-a'].set);
  assert.equal(m.marketingPhoneSetFair(p.ours.set,
    { 'ref-a': p.refs['ref-a'].set }, ['ref-a']), true);
});

test('a set given to ours and not to a reference is refused', async () => {
  const p = await given(true, false);
  assert.ok(p.ours.set);
  assert.equal(p.refs['ref-a'].set, undefined);
  assert.throws(() => m.marketingPhoneSetFair(p.ours.set,
    { 'ref-a': p.refs['ref-a'].set }, ['ref-a']), /but not to ref-a/);
});

test('a set given to a reference and not to ours is refused', async () => {
  const p = await given(false, true);
  assert.equal(p.ours.set, undefined);
  assert.throws(() => m.marketingPhoneSetFair(p.ours.set,
    { 'ref-a': p.refs['ref-a'].set }, ['ref-a']), /but not to ours/);
});

test('the still judge is not handed the set a second time', () => {
  const root = tmp();
  const e = refEntry(root, 'ref-a');
  e.aspects.phone.pictures.push('lab/t/ref-a/extra.png');
  const ev = evidenceOf({ entries: [{ ...e, pictures: [
    'lab/t/ref-a/home.png'] }] })['ref-a'];
  assert.deepEqual(ev.aspectPictures, ['lab/t/ref-a/extra.png']);
});

test('every appui reference holds its phone set, listed by hash', () => {
  const ev = JSON.parse(fs.readFileSync('org/visual-evidence.json',
    'utf8'));
  const held = new Set(fs.readFileSync('lab/w-judge-scroll/refs.sha256',
    'utf8').split('\n').filter(Boolean).map((l) => l.split(/\s+/)[1]));
  const ui = ev.entries.filter((e) => e.id.startsWith('appui-')
    && !e.notSeen);
  assert.ok(ui.length >= 6, 'the six app references');
  for (const e of ui) {
    const a = e.aspects.phone;
    const set = a.phoneSet ?? [];
    assert.ok(set.length >= 2, `${e.id}: no phone set`);
    assert.deepEqual(a.pictures, set.map((x) => x.path), e.id);
    assert.ok(set.every((x) => held.has(x.path)), `${e.id}: not held`);
    const kinds = set.map((x) => x.kind);
    const first = kinds.indexOf('viewport');
    assert.equal(first, 0, `${e.id}: the screens come first`);
    assert.deepEqual(kinds, [...kinds].sort((p, q) =>
      ['viewport', 'strip', 'fold'].indexOf(p)
      - ['viewport', 'strip', 'fold'].indexOf(q)), `${e.id}: order`);
  }
});
