// Every font a built site ships is noted for its licence line, the
// heading faces of a design direction included: a font with no note
// stops the hand-over of the whole site.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { hostRightsFont } from './site-provenance-kit.mjs';
import { DISPLAY, installFonts } from './lib/site-fonts.mjs';
import { noteProvenance } from './lib/site-provenance.mjs';

for (const direction of Object.keys(DISPLAY)) {
  test(`${direction}: every shipped font is noted`, () => {
    const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'fn-')),
      'build');
    fs.mkdirSync(out);
    installFonts(out, true, direction);
    const shipped = fs.readdirSync(path.join(out, 'fonts'))
      .filter((n) => n.endsWith('.woff2')).map((n) => `fonts/${n}`);
    const notes = noteProvenance(out, null);
    assert.deepEqual(notes.map((n) => n.path).sort(), shipped.sort());
    for (const n of notes) assert.match(hostRightsFont(n.font), /SIL OPEN/i);
  });
}
