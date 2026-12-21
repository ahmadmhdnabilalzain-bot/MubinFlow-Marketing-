// live-cursors as the order maker meets it (W-GAP-CURSORS): in the
// catalogue and valid, off by default, refused in words when left off
// or pointed off the site, placed on request, and inside the page's
// size and policy limits. The two-browser run is in
// web-presence-browser.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { LIMITS, assemble, placeable } from './lib/web-assemble.mjs';
import { catalogue, schemaTools } from './lib/web-mounts.mjs';
import { ADAPTERS, HINTS } from './lib/web-runtime/registry.mjs';

const page = (props) => '<!doctype html>\n<html lang="en" dir="ltr"><head>'
  + '<meta charset="utf-8"><title>Marsa Roasters</title></head><body>'
  + '<h1>Marsa Roasters</h1><main data-mf-block="live-cursors" '
  + `data-mf-props='${JSON.stringify(props)}'><p>Small batches, roasted `
  + 'in Al Quoz.</p></main></body></html>';
const build = (props) => assemble(page(props), { files: [],
  dir: fs.mkdtempSync(path.join(os.tmpdir(), 'lc-')) });

test('it is in the catalogue, valid, placeable and told to the maker',
  async () => {
    const d = catalogue().get('live-cursors');
    assert.ok(d, 'not in org/web-blocks.json');
    const t = await schemaTools();
    assert.deepEqual(t.checkDescriptor({ ...d, what: d.what.join(' '),
      reducedMotion: d.reducedMotion.join(' '),
      fallback: d.fallback.join(' '),
      rtl: { ...d.rtl, how: d.rtl.how.join(' ') } }), []);
    assert.ok(ADAPTERS['live-cursors'] && HINTS['live-cursors']);
    assert.ok(placeable().some((x) => x.id === 'live-cursors'));
    assert.match(fs.readFileSync('skills/web-blocks/placeable.md', 'utf8'),
      /- live-cursors:/);
  });

test('it is off by default and the schema says so', () => {
  const p = catalogue().get('live-cursors').props.properties;
  assert.equal(p.on.default, false);
  assert.match(p.relay.pattern, /\^\//);
});

test('a page that leaves it off is refused in words', async () => {
  const r = await build({});
  assert.equal(r.ok, false);
  assert.match(r.faults.join(' '), /live-cursors: it is off by default/);
});

test('a relay that is not a path of the site is refused', async () => {
  for (const relay of ['https://relay.example/x', '//relay.example/x',
    'mf-presence', '/a b']) {
    const r = await build({ on: true, relay });
    assert.equal(r.ok, false, relay);
  }
});

test('a page that asks for it is built with no new host in its policy',
  async () => {
    const r = await build({ on: true });
    assert.equal(r.ok, true, String(r.faults));
    assert.match(r.html, /connect-src 'self' blob: data:;/);
    const csp = r.html.match(/Content-Security-Policy[\s\S]*?">/)[0];
    assert.ok(!/https?:\/\//.test(csp), 'the policy names a host');
    assert.ok(r.runtime.gzip < LIMITS.runtime);
    const d = catalogue().get('live-cursors');
    assert.ok(r.runtime.gzip <= d.budget.gzipBytes + 1500,
      `the runtime of one block is ${r.runtime.gzip} gzip bytes`);
  });
