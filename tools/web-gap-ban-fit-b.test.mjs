// lanyard (CP10) and path-scrub (CP03) reach an order (LEDGER 4vy):
// both are placeable, the maker is told of them, the page passes the
// design bans as they stand (4sf), and the lanyard no longer carries a
// physics engine, so the page runtime stays under its 450 KB cap.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assemble, LIMITS, placeable, RUNTIME, summaryOf }
  from './lib/web-assemble.mjs';
import { FX_HELD_OUT } from './lib/web-runtime/registry.mjs';
import { scanText } from './check-ui-bans.mjs';
import { SETS } from './live/web-orders/sets.mjs';
import { mountOf, pageOf } from './live/web-capc-wire/mounts.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wgb-'));
const IDS = ['lanyard', 'path-scrub'];
const build = async (html) => {
  const dir = tmp();
  const r = await assemble(html, { dir, files: [] });
  return { r, dir };
};

test('an order can pick each: placeable, in the door, in the list', () => {
  const ok = new Set(placeable().map((d) => d.id));
  const door = fs.readFileSync('skills/web-blocks/placeable.md', 'utf8');
  const list = summaryOf();
  for (const id of IDS) {
    assert.ok(ok.has(id), `${id} is not placeable`);
    assert.ok(door.includes(`- ${id}:`), `${id} is not in the door`);
    assert.ok(list.includes(id), `${id} is not in the maker's list`);
    assert.ok(!FX_HELD_OUT[id], `${id} is still held out`);
  }
  assert.deepEqual(SETS.badge.blocks, IDS);
});

test('a page placing both assembles and each mount is kept', async () => {
  const { r } = await build(pageOf(IDS));
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  for (const id of IDS) assert.ok(r.blocks.includes(id), id);
});

test('the page and its runtime pass the design bans as they stand',
  async () => {
    const { r, dir } = await build(pageOf(IDS));
    assert.equal(r.ok, true, JSON.stringify(r.faults));
    const js = fs.readFileSync(path.join(dir, RUNTIME), 'utf8');
    assert.deepEqual(scanText('page.html', r.html), []);
    assert.deepEqual(scanText(RUNTIME, js), []);
    const mine = mountOf('path-scrub');
    assert.ok(!/<svg/i.test(mine), 'the order authors no <svg>');
  });

test('an <svg> the maker draws inside the block is still a breach',
  async () => {
    const svg = '<svg width="600" height="400" viewBox="0 0 600 400">'
      + '<path d="M0 0L600 400"/></svg>';
    const html = pageOf([], mountOf('path-scrub').replace('<section',
      `${svg}<section`));
    const { r } = await build(html);
    const found = scanText('index.html', r.ok ? r.html : html);
    assert.ok(found.length > 0, 'the ban did not see the drawn <svg>');
    assert.match(JSON.stringify(found), /4sf|svg/i);
  });

test('the lanyard page carries no physics engine and fits the cap',
  async () => {
    const { r, dir } = await build(pageOf(['lanyard']));
    assert.equal(r.ok, true, JSON.stringify(r.faults));
    const js = fs.readFileSync(path.join(dir, RUNTIME), 'utf8');
    assert.ok(!/rapier/i.test(js), 'a physics engine is bundled');
    assert.ok(!/WebAssembly\.(instantiate|compile)/.test(js),
      'a WebAssembly build is bundled');
    assert.ok(r.runtime.gzip < LIMITS.runtime,
      `${r.runtime.gzip} gzip bytes`);
    assert.ok(r.runtime.gzip < 100000, `${r.runtime.gzip} gzip bytes`);
    assert.ok(!r.html.includes('wasm-unsafe-eval'), 'wasm is allowed');
  });
