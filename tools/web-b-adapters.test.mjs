// The loader-intro and keys-scroll blocks are reachable from an order
// (W-WEB-ADAPT, LEDGER 4vy): placed from data-mf-block and props,
// refused in words when the order cannot support them, bundled, and
// mounted in a real Chromium.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assemble, summaryOf } from './lib/web-assemble.mjs';
import { ADAPTERS, UNPLACEABLE } from './lib/web-runtime/registry.mjs';
import { manifestOf } from './lib/web-keys-check.mjs';
import { page } from './live/web-adapters/markup-page.mjs';

const PIC = 'marsa-roasters-copper-coffee-bean.png';
const tmp = (withPic = true) => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'wb-'));
  if (withPic) fs.writeFileSync(path.join(d, PIC), Buffer.alloc(40000, 1));
  return d;
};
const mount = (id, props, inner) => `<div data-mf-block="${id}" `
  + `data-mf-props='${JSON.stringify(props)}'>${inner}</div>`;
const KEYS = { tracks: [
  { target: '#a', stops: [{ at: 0, look: { opacity: 0 } },
    { at: 'mid', look: { opacity: 1 } }, { at: 1, look: { opacity: 0 } }] },
  { target: '.b', stops: [{ at: 0, look: { opacity: 0 } },
    { at: 0.5, look: { opacity: 1 } }, { at: 1, look: { opacity: 0 } }] },
], anchors: { mid: 0.5 } };
const INNER = '<h2 id="a">Thursday roast</h2><p class="b">Ships Saturday</p>';
const said = async (m, ctx) => (await assemble(page([m]), ctx)).faults
  ?.join(' | ');

test('keys-scroll has an adapter; the loader is held back (no '
  + 'preloader on a built site)', () => {
  assert.ok(ADAPTERS['keys-scroll'], 'keys-scroll has no adapter');
  assert.equal(UNPLACEABLE['keys-scroll'], undefined);
  assert.match(summaryOf(), /- keys-scroll:/);
  // the owner's rule of 21 December: no preloader or loading screen
  assert.match(UNPLACEABLE['loader-intro'], /no preloader/);
  assert.doesNotMatch(summaryOf(), /- loader-intro:/);
});

test('an order that places the loader is refused in words', async () => {
  const f = await said(mount('loader-intro', { lang: 'en' },
    '<p>Roasted every Thursday</p>'), { dir: tmp(), files: [PIC] });
  assert.match(f, /loader-intro: it cannot be placed.*no preloader/);
});

test('keys-scroll is placed with tracks that hit the mount\'s elements',
  async () => {
    const dir = tmp(false);
    const r = await assemble(page([mount('keys-scroll', KEYS, INNER)]),
      { dir, files: [] });
    assert.equal(r.ok, true, String(r.faults));
    assert.match(fs.readFileSync(path.join(dir, 'mf-runtime.js'), 'utf8'),
      /animation-timeline|scroll-timeline|view-timeline/);
  });

test('keys-scroll refuses a group in words', async () => {
  const ctx = () => ({ dir: tmp(false), files: [] });
  const t = (props, inner = INNER) => said(mount('keys-scroll', props,
    inner), ctx());
  assert.match(await t({}), /needs 2 tracks/);
  assert.match(await t({ ...KEYS, tracks: [KEYS.tracks[0], { target: '.b',
    stops: KEYS.tracks[1].stops.slice(0, 2) }] }), /too few items/);
  assert.match(await t({ ...KEYS, tracks: [KEYS.tracks[0],
    { ...KEYS.tracks[1], target: '.missing' }] }),
  /not an element of the mount/);
  assert.match(await t({ tracks: KEYS.tracks }), /anchor "mid"/);
  assert.match(await t({ ...KEYS, tracks: [KEYS.tracks[0],
    { ...KEYS.tracks[1], target: 'div .b' }] }), /#id, \.class or a tag/);
});
