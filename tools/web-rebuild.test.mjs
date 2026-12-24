// The no-model rebuild (W-WEB-FIX-SITE): a committed build is rebuilt
// from its own page with the build's steps; a second run changes
// nothing, and the folder passes the site QA gate and its file checks.
import test from './lib/web-browser-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { draftOf, rebuild } from './lib/web-rebuild.mjs';
import { siteQaFaults } from './lib/site-qa.mjs';
import { siteFileFaults } from './lib/site-qa-files.mjs';

const SRC = 'lab/cap/web-orders/ui/order/build';
let chromium = null;
try { chromium = await (await import(
  '../packages/site-look/src/chromium.ts')).findChromium(); } catch { }
const skip = chromium && fs.existsSync(SRC) ? false : 'no Chromium here';

test('the draft is the page less what the build added', () => {
  const built = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8');
  const d = draftOf(built);
  for (const re of [/Content-Security-Policy/, /mf-runtime\.js/,
    /ld\+json/, /rel="canonical"/, /og:title/, /rel="manifest"/,
    /mf-harden/, /data-mf-at/]) assert.doesNotMatch(d, re);
  assert.match(d, /data-mf-block="site-utils"/);
});

test('a rebuild twice gives the same folder, and it passes the gate',
  { skip, timeout: 280000 }, async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rebuild-'));
    fs.cpSync(SRC, dir, { recursive: true });
    const at = { origin: 'https://dunes-cycles.example', name: 'Dunes',
      now: '2026-12-21' };
    // the old build holds a shader drawn by code: a rebuild refuses it,
    // and the page takes a plain ground where it stood
    await assert.rejects(rebuild(dir, at), /shader-extra: refused/);
    const old = path.join(dir, 'index.html');
    fs.writeFileSync(old, fs.readFileSync(old, 'utf8')
      .replace('data-mf-block="shader-extra"', 'data-plain-ground'));
    // and its page variables, which have no shader block to drive
    await assert.rejects(rebuild(dir, at), /scene-variables: it cannot be/);
    fs.writeFileSync(old, fs.readFileSync(old, 'utf8')
      .replace('data-mf-block="scene-variables"', 'data-plain-steps'));
    // so is its loader ring: a built site has no page wait
    await assert.rejects(rebuild(dir, at), /"loader-ring" is refused/);
    fs.writeFileSync(old, fs.readFileSync(old, 'utf8')
      .replace('data-mf-block="ui-motion-piece"', 'data-plain-words'));
    await rebuild(dir, at);
    const first = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
    const heads = fs.readFileSync(path.join(dir, '_headers'), 'utf8');
    await rebuild(dir, at);
    assert.equal(fs.readFileSync(path.join(dir, 'index.html'), 'utf8'),
      first);
    assert.equal(fs.readFileSync(path.join(dir, '_headers'), 'utf8'), heads);
    assert.deepEqual(siteFileFaults(dir), []);
    assert.deepEqual(await siteQaFaults(path.join(dir, 'index.html'),
      { handlers: ['site-forms'] }), []);
  });
