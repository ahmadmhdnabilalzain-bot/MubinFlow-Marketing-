// live-cursors as the order maker meets it (W-GAP-CURSORS): in the
// catalogue and valid, but not on client pages: it needs a relay on the
// site's own host, which a built site does not have. The runtime's own
// two-browser run is in web-presence-browser.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assemble, placeable } from './lib/web-assemble.mjs';
import { catalogue, schemaTools } from './lib/web-mounts.mjs';

const page = (props) => '<!doctype html>\n<html lang="en" dir="ltr"><head>'
  + '<meta charset="utf-8"><title>Marsa Roasters</title></head><body>'
  + '<h1>Marsa Roasters</h1><main data-mf-block="live-cursors" '
  + `data-mf-props='${JSON.stringify(props)}'><p>Small batches, roasted `
  + 'in Al Quoz.</p></main></body></html>';
const build = (props) => assemble(page(props), { files: [],
  dir: fs.mkdtempSync(path.join(os.tmpdir(), 'lc-')) });

test('it stays in the catalogue, valid, but is not offered to the maker',
  async () => {
    const d = catalogue().get('live-cursors');
    assert.ok(d, 'not in org/web-blocks.json');
    const t = await schemaTools();
    assert.deepEqual(t.checkDescriptor({ ...d, what: d.what.join(' '),
      reducedMotion: d.reducedMotion.join(' '),
      fallback: d.fallback.join(' '),
      rtl: { ...d.rtl, how: d.rtl.how.join(' ') } }), []);
    assert.ok(!placeable().some((x) => x.id === 'live-cursors'));
    assert.doesNotMatch(fs.readFileSync('skills/web-blocks/placeable.md',
      'utf8'), /- live-cursors:/);
    assert.match(fs.readFileSync('skills/web-blocks/interact.md', 'utf8'),
      /## live-cursors\n\n\*\*Not on client pages:/);
  });

test('a page that places it is refused in words, on or off', async () => {
  for (const props of [{}, { on: true },
    { on: true, relay: 'https://relay.example/x' }]) {
    const r = await build(props);
    assert.equal(r.ok, false, JSON.stringify(props));
    assert.match(r.faults.join(' '), /live-cursors: it cannot be placed/);
  }
});
