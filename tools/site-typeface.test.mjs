// LEDGER 5cu: the agent picks the client's font; a client's own font is
// kept; the site ships exactly the chosen faces, and never Inter in
// silence.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { installFonts, rewriteFamilies } from './lib/site-fonts.mjs';
import { fontFaults } from './lib/site-qa-files.mjs';
import { SHELF, typefaceOf } from './lib/site-typeface.mjs';

const REASON = 'a quiet serif for a perfume house, its naskh partner';
const PICKED = { kind: 'picked', latin: 'cormorant-garamond',
  arabic: 'noto-naskh-arabic', reason: REASON };
const faultsOf = (brand, arabic = true) => typefaceOf(brand, { arabic })
  .faults;
const faces = (brand) => typefaceOf(brand, { arabic: true }).faces;

/** A one-page site hardened with `chosen`; returns its folder. */
function site(chosen, css = 'body{font-family:Inter,sans-serif}') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'face-'));
  const made = installFonts(dir, true, null, chosen);
  fs.writeFileSync(path.join(dir, 'index.html'), '<html lang="ar"><head>'
    + `<style>${made.css.join('\n')}\n${rewriteFamilies(css, chosen)}`
    + '</style></head><body>نص</body></html>');
  return dir;
}
const gate = (dir, chosen) => fontFaults(dir, ['index.html'], chosen);

test('every face on the shelf has its files and its licence', () => {
  const at = new URL('./lib/site-fonts/', import.meta.url);
  for (const f of SHELF) {
    assert.ok(['latin', 'arabic'].includes(f.script), f.id);
    assert.match(f.source, /^https:/, f.id);
    assert.ok(fs.existsSync(new URL(`${f.licenceFile}-OFL.txt`, at)), f.id);
    for (const x of f.files) {
      assert.ok(fs.existsSync(new URL(x.file, at)), x.file);
    }
  }
});

test('no choice on the brand record stops, naming what is missing', () => {
  assert.match(faultsOf({ kind: 'none' }).join(), /no typeface is chosen/);
  assert.match(faultsOf(undefined).join(), /no typeface is chosen/);
});

test('a choice is checked: face, script, reason, Arabic', () => {
  assert.deepEqual(faultsOf({ typeface: PICKED }), []);
  const bad = (more) => faultsOf({ typeface: { ...PICKED, ...more } })
    .join();
  assert.match(bad({ latin: 'arial' }), /"arial" is not on the shelf/);
  assert.match(bad({ arabic: 'manrope' }), /not an Arabic face/);
  assert.match(bad({ arabic: undefined }), /no Arabic face/);
  assert.match(bad({ reason: '' }), /reason/);
  assert.deepEqual(faultsOf({ typeface: { ...PICKED, arabic: undefined } },
    false), []);
});

test('a client with a font of their own keeps it', () => {
  const fonts = [{ name: 'Cairo', from: 'client-upload' }];
  assert.match(faultsOf({ fonts, typeface: PICKED }).join(),
    /the client's own font "Cairo" is kept/);
  assert.deepEqual(faultsOf({ fonts, typeface: { kind: 'own',
    latin: 'cairo-latin', arabic: 'cairo' } }), []);
  assert.match(faultsOf({ fonts: [{ name: 'Desert Sans' }] }).join(),
    /"Desert Sans" is not on the shelf: add its WOFF2 and licence/);
});

test('the site ships exactly the chosen faces, with their licences', () => {
  const chosen = faces({ typeface: PICKED });
  const dir = site(chosen);
  assert.deepEqual(gate(dir, chosen), []);
  const shipped = fs.readdirSync(path.join(dir, 'fonts')).join(' ');
  assert.match(shipped, /cormorant-garamond-latin\..*noto-naskh-arabic\./);
  assert.match(shipped, /OFL-Cormorant-Garamond\.txt/);
  assert.doesNotMatch(shipped, /inter|plex/i);
});

test('the gate fails another face, a missing licence, no Arabic', () => {
  const chosen = faces({ typeface: PICKED });
  const other = faces({ typeface: { ...PICKED, latin: 'manrope' } });
  assert.match(gate(site(other), chosen).join(), /manrope/i);
  assert.match(gate(site(chosen, 'b{font-family:Inter}'), other).join(),
    /cormorant garamond/i);
  const unlicensed = site(chosen);
  fs.rmSync(path.join(unlicensed, 'fonts/OFL-Noto-Naskh-Arabic.txt'));
  assert.match(gate(unlicensed, chosen).join(), /licence/);
  assert.match(gate(site([chosen[0]]), chosen).join(), /Arabic/);
});

test('the font shorthand with a numeric weight is read too', () => {
  const chosen = faces({ typeface: PICKED });
  const css = 'body{font:400 1rem/1.65 Inter,IBM Plex Sans Arabic,serif}';
  const page = rewriteFamilies(css, chosen);
  assert.doesNotMatch(page, /Inter|Plex/);
  assert.match(page, /font:400 1rem\/1\.65 Cormorant Garamond,/);
  const dir = site(chosen);
  fs.appendFileSync(path.join(dir, 'index.html'), `<style>${css}</style>`);
  assert.match(gate(dir, chosen).join(), /names "inter"/);
});
