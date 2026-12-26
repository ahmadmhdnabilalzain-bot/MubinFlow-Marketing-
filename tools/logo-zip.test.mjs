import assert from 'node:assert/strict';
import test from 'node:test';
import { buildLogoZip } from './lib/logo-zip.mjs';
import { guidePage, readme } from './lib/logo-guide.mjs';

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

test('a kit with no stamp files promises no stamp anywhere', () => {
  const kit = [{ path: 'logo/a.svg', bytes: Buffer.from('a') },
    { path: 'stamp-waits.txt', bytes: Buffer.from('waits') }];
  for (const l of ['en', 'ar']) {
    const g = guidePage(l, 'x', ['en', 'ar'], false);
    assert.doesNotMatch(g, /stamp|الختم|ختم الشركة/i, l);
  }
  const all = buildLogoZip('x', kit, ['en', 'ar']).bytes.toString('latin1');
  assert.ok(all.includes('README.txt'));
  assert.doesNotMatch(readme('x', ['logo/a.svg'], ['en']), /stamp/i);
  assert.match(readme('x', ['stamp/a.svg'], ['en']), /your stamp/);
  assert.ok(guidePage('en', 'x', ['en'], true).includes('order your stamp'));
});

test('with no stamp the Arabic guide and README hold no English', () => {
  const ar = guidePage('ar', 'x', ['en', 'ar'], false);
  assert.doesNotMatch(ar, /Everything in this zip/);
  assert.match(guidePage('en', 'x', ['en', 'ar'], false),
    /Everything in this zip/);
  const text = readme('x', ['logo/a.svg'], ['en', 'ar']);
  assert.equal(text.split('Open guide/index.html first').length, 2);
});
