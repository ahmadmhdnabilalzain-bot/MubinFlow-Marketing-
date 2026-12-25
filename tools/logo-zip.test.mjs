import assert from 'node:assert/strict';
import test from 'node:test';
import { buildLogoZip } from './lib/logo-zip.mjs';
import { guidePage } from './lib/logo-guide.mjs';

const kit = [{ path: 'logo/logo.svg', bytes: Buffer.from('<svg/>') },
  { path: 'stamp/stamp-round-blue.svg', bytes: Buffer.from('<svg/>') }];

test('the zip holds the kit, both guides and a README', () => {
  const z = buildLogoZip('Zaytoon Cafe', kit, ['en', 'ar']);
  const paths = z.listing.map((f) => f.path);
  for (const p of ['logo/logo.svg', 'guide/index.html',
    'guide/ar/index.html', 'README.txt']) assert.ok(paths.includes(p), p);
  assert.equal(z.bytes.readUInt32LE(0), 0x04034b50);
  assert.match(z.sha256, /^[0-9a-f]{64}$/);
});
test('the guide covers print, Gmail, Outlook, Apple Mail and stamps', () => {
  for (const lang of ['en', 'ar']) {
    const g = guidePage(lang, 'Zaytoon Cafe');
    for (const w of ['Gmail', 'Outlook', 'Apple Mail', '85', 'SVG']) {
      assert.ok(g.includes(w), `${lang}: ${w}`);
    }
  }
  assert.match(guidePage('ar', 'x'), /dir="rtl"/);
  assert.match(guidePage('ar', 'x'), /طلب الختم/);
});
test('the guide claims no compliance or approval', () => {
  const g = guidePage('en', 'x');
  assert.doesNotMatch(g, /compliant|certified|approved by|guarantee/i);
});
test('a kit with its own guide or README is refused', () => {
  assert.throws(() => buildLogoZip('x', [...kit, { path: 'README.txt',
    bytes: Buffer.from('x') }], ['en', 'ar']), /README/);
  assert.throws(() => buildLogoZip('x', [...kit, { path: 'guide/index.html',
    bytes: Buffer.from('x') }], ['en', 'ar']), /guide/);
});
test('the zip is the same twice (a fixed time)', () => {
  assert.deepEqual(buildLogoZip('x', kit, ['en']).bytes,
    buildLogoZip('x', kit, ['en']).bytes);
});
test('the product is named MubinFlow - Marketing, in both languages', () => {
  for (const l of ['en', 'ar']) {
    assert.ok(guidePage(l, 'x').includes('MubinFlow - Marketing'), l);
  }
});
