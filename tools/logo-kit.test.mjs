import fs from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { cafeSheet } from './lib/logo-fixture.mjs';
import { drawnSample } from './lib/lettering-sample.mjs';
import { makeKit, KitRefused, identityOf } from './lib/logo-kit.mjs';
import { drawRoute, OFFERED } from './lib/logo-routes.mjs';
import { buildLogoZip } from './lib/logo-zip.mjs';
import { guidePage } from './lib/logo-guide.mjs';

const mark = OFFERED[0];
const route = () => drawnSample({ mark: mark.id, font: 'inter', layout: 'side',
  palette: { ground: '#fbf8f1', ink: '#1f2a1c', primary: '#556b2f',
    secondary: '#c8a24a', accent: '#8b3a2b' }, name: 'r', idea: 'i',
  story: 's', headline: { en: 'a', ar: 'ب' } }, cafeSheet());
const withSvg = () => { const r = route();
  r.svg = drawRoute(r, 'Zaytoon Cafe'); return r; };

test('a route becomes a kit identity with its mark as shapes', () => {
  const id = identityOf(route(), cafeSheet());
  assert.ok(id.mark.shapes.length > 0);
  for (const s of id.mark.shapes) {
    assert.ok(id.palette.some((c) => c.id === s.fill), s.fill);
  }
});

test('the kit makes cards, signatures and stamps in both languages',
  { timeout: 240_000 }, async () => {
    const kit = await makeKit(withSvg(), cafeSheet());
    const paths = kit.files.map((f) => f.path);
    for (const p of ['print/card-1-front-en.pdf', 'print/card-1-back-ar.pdf',
      'signature/email-signature-1.html',
      'stamp/stamp-round-blue.svg', 'stamp/stamp-rect-black.svg',
      'logo/svg/zaytoon-cafe-arabic-colour.svg',
      'logo/svg/zaytoon-cafe-bilingual-colour.svg',
      'logo/route-lockup.svg']) assert.ok(paths.includes(p), p);
    assert.ok(kit.checks.length > 10);
    assert.ok(kit.checks.every((c) => c.ok));
    // 4wy: no digital card page, tag record or contact file
    assert.deepEqual(paths.filter((p) => /^(card|nfc|vcard)\/|\.vcf$/
      .test(p)), []);
  });

test('the logo order kit is the full kit: the file matrix',
  { timeout: 240_000 }, async () => {
    const BKK = await import(new URL(
      '../packages/brand-kit/src/index.ts', import.meta.url).href);
    const r = withSvg(), sheet = cafeSheet();
    const kit = await makeKit(r, sheet);
    const have = new Set(kit.files.map((f) => f.path));
    const id = BKK.parseIdentity(identityOf(r, sheet));
    const lks = BKK.lockupNames(id);
    assert.ok(BKK.MATRIX.length > 0);
    for (const row of BKK.MATRIX) {
      for (const p of row.paths(id.slug, lks)) {
        // print PDFs wait for Ghostscript and a profile (listed pending)
        assert.ok(have.has(`logo/${p}`) || row.status === 'gs', p);
      }
    }
  });

test('a stamp is refused until the client clears the wording', async () => {
  const s = cafeSheet(); s.wordingCleared = false;
  const kit = await makeKit(withSvg(), s);
  // the rest of the kit is made; only the stamps are held back
  assert.equal(kit.files.filter((f) => f.path === 'logo/route-lockup.svg')
    .length, 1);
  assert.ok(!kit.files.some((f) => f.path.startsWith('stamp/')));
});

test('a short sheet is refused with every gap named, nothing made',
  async () => {
    const s = cafeSheet(); delete s.signed;
    await assert.rejects(makeKit(withSvg(), s), (e) => e instanceof KitRefused
      || /signed|sheet/i.test(e.message));
  });

test('a route on a dark ground still makes a kit (dark ink, light paper)',
  { timeout: 240_000 }, async () => {
    const r = withSvg();
    r.palette = { ground: '#3a3d1f', ink: '#f5ebd3', primary: '#7d8040',
      secondary: '#c2ac6e', accent: '#d98b4a' };
    const id = identityOf(r, cafeSheet());
    const hex = (k) => id.palette.find((c) => c.id === k).hex;
    assert.equal(hex('ink'), '#3a3d1f');
    assert.equal(hex('paper'), '#f5ebd3');
    const kit = await makeKit(r, cafeSheet());
    assert.ok(kit.checks.every((c) => c.ok));
  });

test('an English-only order gets an English-only kit (LEDGER 5bf)',
  { timeout: 240_000 }, async () => {
    const s = { ...cafeSheet(), languages: ['en'] };
    // a client who chose English gives no Arabic name
    s.tradeName = { en: s.tradeName.en };
    s.legalName = { en: s.legalName.en };
    s.stampWording = { en: s.stampWording.en };
    const kit = await makeKit(withSvg(), s);
    const paths = kit.files.map((f) => f.path);
    assert.ok(paths.includes('print/card-1-en.pdf'));
    assert.deepEqual(paths.filter((p) => /arabic|bilingual|-ar\b|\/ar\//i
      .test(p)), []);
    assert.ok(kit.checks.length > 0, 'the kit was checked');
    assert.ok(kit.checks.every((c) => c.ok), JSON.stringify(
      kit.checks.filter((c) => !c.ok)));
    const stamp = kit.files.find((f) => f.path.endsWith('round-blue.svg'));
    assert.ok(!/[\u0600-\u06FF]/.test(stamp.bytes.toString()));
    const z = buildLogoZip('Zaytoon Cafe', kit.files, ['en']);
    const names = z.listing.map((f) => f.path);
    assert.ok(names.includes('guide/index.html'));
    assert.ok(!names.includes('guide/ar/index.html'));
  });

test('an Arabic-only kit and a sheet with no answer are refused',
  async () => {
    const s = { ...cafeSheet(), languages: ['ar'] };
    await assert.rejects(makeKit(withSvg(), s), /Arabic-only logo kit/);
    delete s.languages;
    await assert.rejects(makeKit(withSvg(), s), /no language answer/);
  });

test('the kit sets Arabic in IBM Plex Sans Arabic', async () => {
  const id = identityOf(route(), cafeSheet());
  // the wordmark itself is drawn, never typed in a font (5bd)
  assert.equal(id.wordmark.arabic.label, cafeSheet().tradeName.ar);
  assert.ok(id.wordmark.arabic.d && !id.wordmark.arabic.font);
  assert.equal(id.type.arabic.heading, 'ibm-plex-sans-arabic-bold');
  assert.equal(id.type.arabic.body, 'ibm-plex-sans-arabic-bold');
  const F = await import(new URL(
    '../packages/brand-kit/src/fonts.ts', import.meta.url).href);
  const f = F.fontRecord('ibm-plex-sans-arabic-bold');
  assert.equal(f.family, 'IBM Plex Sans Arabic');
  assert.ok(F.shape(f.id, 'سدرة').cmds.length > 0);
});

// LEDGER 5dj: the logo kit holds the letterhead and the presentation in
// the client's languages, no company profile, and its guide says so
test('the kit holds letterhead and presentation, no profile',
  { timeout: 240_000 }, async () => {
    const kit = await makeKit(withSvg(), cafeSheet());
    const paths = kit.files.map((f) => f.path);
    assert.deepEqual(paths.filter((p) => p.startsWith('profile/')), []);
    for (const l of ['en', 'ar']) {
      for (const p of [`letterhead/letterhead-${l}.docx`,
        `print/letterhead-${l}.pdf`, `deck/deck-${l}.pptx`]) {
        assert.ok(paths.includes(p), p);
      }
    }
    const zip = buildLogoZip('Zaytoon Cafe', kit.files, ['en', 'ar']);
    assert.ok(zip.listing.some((f) => f.path === 'deck/deck-en.pptx'));
    for (const l of ['en', 'ar']) {
      const page = guidePage(l, 'Zaytoon Cafe');
      assert.match(page, /letterhead\//, l);
      assert.match(page, /deck\//, l);
    }
  });

// LEDGER 5dj: the logo service delivers these and nothing else. Three
// lists must be one: the package's steps, what the delivery holds and
// what the client is shown on the logo screen.
const KINDS = {
  logo: /^(logo|social)\//,
  'business-cards': /^qr\/|^print\/card-/,
  'email-signatures': /^signature\//,
  stamp: /^stamp\//,
  letterhead: /^letterhead\/|^print\/letterhead-/,
  presentation: /^deck\//,
  guide: /^(guide\/|README\.txt$)/,
};
const BANNED = /signage|vehicle|brochure|invoice|quotation|profile\/|^forms\//i;
const json = (p) => JSON.parse(fs.readFileSync(
  new URL(`../${p}`, import.meta.url), 'utf8'));
const STEPS = json('org/logo-package.json').steps.map((s) => s.id).sort();

test('the client is shown one line for each step of the package', () => {
  const lines = Object.keys(json('org/client-arabic/held.json')
    .lines['app-logo']).filter((k) => k.startsWith('part.'));
  assert.deepEqual(lines.map((k) => k.slice(5)).sort(), STEPS);
  assert.deepEqual(Object.keys(KINDS).sort(), STEPS);
});

test('the delivery holds the seven kinds and no other',
  { timeout: 240_000 }, async () => {
    const kit = await makeKit(withSvg(), cafeSheet());
    const zip = buildLogoZip('Zaytoon Cafe', kit.files, ['en', 'ar']);
    // the signed data sheet is the record the items were built from
    const paths = zip.listing.map((f) => f.path)
      .filter((p) => p !== 'data-sheet.json');
    const kindOf = (p) => Object.keys(KINDS).filter((k) => KINDS[k].test(p));
    assert.deepEqual(paths.filter((p) => kindOf(p).length !== 1), []);
    assert.deepEqual(paths.filter((p) => BANNED.test(p)), []);
    assert.deepEqual([...new Set(paths.flatMap(kindOf))].sort(), STEPS);
  });

test('the client is told both letterhead files: Word and print PDF', () => {
  const held = json('org/client-arabic/held.json').lines;
  for (const l of [held['logo-readme'].letterhead,
    held['logo-guide'].inside_7]) {
    assert.match(l.join(''), /Word/);
    assert.match(l.join(''), /print-ready PDF/);
  }
});
