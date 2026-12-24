process.env.MF_USAGE_SERVICE ??= 'website';
// LEDGER 4ta: lockups, surfaces, the kit, the guide, the clichés, the
// ownable-mark rule, the item map and the door's coverage of every logo
// seat. One planted fault for each item a machine can check.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { assemble as assembleRaw, REPO } from './lib/model-door.mjs';
// every call names a service (4tz); the website carries every module
const assemble = (r, root, o) => assembleRaw(r, root,
  { service: 'logo-and-identity', ...o });
import { bannedFor, clicheFaults, clicheItems, clicheRubric,
  routeSectorFaults, vocabulary } from './lib/logo-ban-cliche.mjs';
import { logoPairTask } from './lib/logo-pair.mjs';
import { cleanDelivery, GUIDE, kitFiles, MARK, MARK_DARK, svg, WORD_EN }
  from './lib/logo-ban-fixture.mjs';
import { guideFaults, kitFaults, sha } from './lib/logo-ban-kit.mjs';
import { lockupFaults } from './lib/logo-ban-lockup.mjs';
import { overlap, reuseFaults, silhouette } from './lib/logo-ban-reuse.mjs';
import { surfaceFaults, VOID, VOID_ALIASES } from './lib/logo-ban-surface.mjs';
import { GATES } from './lib/logo-bans.mjs';

const has = (faults, code) => assert.ok(faults.some((f) =>
  f.startsWith(code)), `${code} expected in ${JSON.stringify(faults)}`);
const kit = () => kitFiles();

test('planted 105: a lockup missing from the kit', async () => {
  const f = kit(); delete f['logo-stacked-ar.svg'];
  has(await lockupFaults(f), 'ban-105 missing');
  assert.deepEqual(await lockupFaults(kit()), []);
});
test('planted 115: a stacked lockup that is not square', async () => {
  const f = kit();
  f['logo-stacked-en.svg'] = svg('0 0 300 100', '<path d="M0 0H5V5Z"/>');
  has(await lockupFaults(f), 'ban-115');
});
test('planted 108 and 109: wordmark in the icon, bad padding', async () => {
  const f = kit();
  f['app-icon.svg'] = MARK.replace('</svg>', '<text x="1" y="1">A</text>'
    + '</svg>');
  const a = await lockupFaults(f);
  has(a, 'ban-108 wordmark-in-icon'); has(a, 'ban-109 padding');
  f['app-icon.svg'] = WORD_EN;
  has(await lockupFaults(f), 'ban-108 wide-inside-icon');
});
test('planted 142: the Arabic wordmark lighter than the English', async () => {
  const f = kit();
  f['wordmark-ar.svg'] = svg('0 0 200 40', '<path d="M0 0H60V28H0Z"/>');
  has(await lockupFaults(f), 'ban-142 arabic-shorter');
  f['wordmark-ar.svg'] = svg('0 0 200 40', '<path d="M0 0H200V8H0Z"/>'
    + '<path d="M0 32H200V40H0Z"/>');
  has(await lockupFaults(f), 'ban-142 arabic-lighter');
  f['wordmark-ar.svg'] = svg('0 0 200 50', '<path d="M0 0H60V40H0Z"/>');
  has(await lockupFaults(f), 'ban-89 line-height');
});

test('planted 60 and 75: a version that fails a surface', () => {
  assert.deepEqual(surfaceFaults({ light: MARK, dark: MARK_DARK }), []);
  has(surfaceFaults({ light: MARK, dark: MARK }), 'ban-60 low-contrast');
  has(surfaceFaults({ light: MARK_DARK, dark: MARK_DARK }),
    'ban-75 low-contrast');
  has(surfaceFaults({ dark: MARK_DARK }), 'ban-75 no-light');
  assert.equal(VOID, '#08080a');
  assert.deepEqual(VOID_ALIASES, ['#070709', '#09090b']);
});

test('planted 146: a kit file missing, a bad og image, a bad hash', () => {
  const d = cleanDelivery();
  assert.deepEqual(kitFaults(d.files, d.manifest), []);
  const f = { ...d.files }; delete f['favicon.svg'];
  has(kitFaults(f, d.manifest), 'ban-146 missing');
  has(kitFaults({ ...d.files, 'og-image.png': Buffer.from('nope') },
    d.manifest), 'ban-146 og-not-png');
  has(kitFaults({ ...d.files, 'mark-only.svg': `${MARK} ` }, d.manifest),
    'ban-146 hash');
  has(kitFaults(d.files, { files: d.manifest.files }), 'ban-146 no-version');
  assert.equal(sha('a').length, 64);
});

test('planted 119: a guide with no Arabic or too few Don\'ts', () => {
  assert.deepEqual(guideFaults(GUIDE), []);
  has(guideFaults({ en: GUIDE.en }), 'ban-119 missing');
  has(guideFaults({ ...GUIDE, ar: GUIDE.en }), 'ban-119 not-arabic');
  has(guideFaults({ ...GUIDE, en: GUIDE.en.replace(/Never [^\n]*\n/g, '') }),
    'ban-119 donts');
});

test('clichés 1 to 25: a banned tag is refused', () => {
  has(clicheFaults({ id: 'm', tags: ['sparkle'] }, {}), 'ban-1');
  has(clicheFaults({ id: 'm', tags: ['infinity', 'leaf'] },
    { sector: 'finance' }), 'ban-11');
  assert.deepEqual(clicheFaults({ id: 'm', tags: ['calm', 'blue'] }, {}), []);
});
test('clichés: the sector exceptions are 9, 14 and 44 only', () => {
  const cut = (tags, sector) => clicheFaults({ id: 'm', tags }, { sector });
  has(cut(['padlock'], 'law'), 'ban-9');
  assert.deepEqual(cut(['padlock', 'shield'], 'security-hardware'), []);
  has(cut(['leaf'], 'cafe'), 'ban-14');
  assert.deepEqual(cut(['leaf', 'drop', 'mountain'], 'eco-hardware'), []);
  has(cut(['hand-drawn'], 'cafe'), 'ban-44');
  assert.deepEqual(cut(['hand-drawn'], 'artisanal-craft'), []);
  has(cut(['sparkle'], 'security-hardware'), 'ban-1');
  const kept = Object.entries(vocabulary()).filter(([, v]) => v.except)
    .map(([, v]) => v.ban);
  assert.deepEqual([...new Set(kept)].sort((a, b) => a - b), [9, 14, 44]);
  assert.ok(bannedFor('eco-hardware').includes('padlock'));
});
test('planted ruling 8: a route that records no sector', () => {
  has(routeSectorFaults({}), 'ban-9 sector-missing');
  assert.deepEqual(routeSectorFaults({ sector: 'hospitality' }), []);
});
test('the held logo judge reads the cliché rubric', () => {
  const files = { A: ['a.png'], B: ['b.png'] };
  assert.match(logoPairTask(files, 'logo'), /Cliché ban/);
  assert.doesNotMatch(logoPairTask(files, 'pack'), /Cliché ban/);
});
test('the judges\' rubric carries the 25 clichés from the standard', () => {
  const items = clicheItems();
  assert.equal(items.length, 25);
  assert.deepEqual(items.map((i) => i.n), Array.from({ length: 25 },
    (_, i) => i + 1));
  assert.match(clicheRubric(), /^25\. Never let an AI image generator/m);
});

test('planted ruling 4: stock origin, no bespoke cut, as-is, near copy',
  async () => {
    const own = { svg: MARK, client: 'a', spec: { origin: 'drawn',
      cut: { kind: 'optical-cut', note: 'x' } } };
    assert.deepEqual(await reuseFaults(own, [], []), []);
    has(await reuseFaults({ ...own, spec: { origin: 'stock' } }), 'ban-17');
    // 5be: the library is study only, never starting geometry
    has(await reuseFaults({ ...own,
      spec: { ...own.spec, origin: 'library-start' } }), 'ban-17');
    has(await reuseFaults({ ...own, spec: { origin: 'drawn' } }), 'ban-143');
    has(await reuseFaults(own, [{ id: 'lib-1', svg: MARK }]), 'ban-145');
    has(await reuseFaults(own, [], [{ id: 'job-9', client: 'b', svg: MARK }]),
      'ban-18 near-copy');
    assert.deepEqual(await reuseFaults(own, [], [{ id: 'job-9', client: 'a',
      svg: MARK }]), []);
    const other = svg('0 0 100 100', '<path d="M50 0L100 100H0Z"/>');
    assert.ok(overlap(await silhouette(MARK), await silhouette(other)) < 0.9);
  });

test('the item map equals the gates and covers the brief', () => {
  const map = JSON.parse(fs.readFileSync(path.join(REPO,
    'org/logo-bans.json'), 'utf8')).gates;
  assert.deepEqual(map, GATES);
  const items = Object.values(GATES).flat();
  for (const n of [50, 110, 111, 114, 116, 124, 125, 136, 137, 51, 58, 61,
    62, 67, 74, 130, 33, 80, 106, 99, 121, 144, 105, 108, 115, 142, 60, 75,
    146, 119]) assert.ok(items.includes(n), `item ${n} has no gate`);
});
test('every library ban tag is in the vocabulary', () => {
  const t = fs.readFileSync(path.join(REPO,
    'packages/logo-library/src/ban-tags.ts'), 'utf8');
  const tags = new Set([...t.matchAll(/"([a-z-]+)"\]/g)].map((m) => m[1]));
  for (const tag of tags) assert.ok(vocabulary()[tag], `${tag} unknown`);
});

/** The seats of a logo order, named for the prompt-coverage test (4su). */
export const LOGO_SEATS = ['logo-designer', 'creative-director',
  'graphic-designer', 'marketing-strategist', 'copywriter',
  'quality-reviewer', 'colourist', 'business-kit-designer',
  'arabic-editor', 'gulf-reader', 'generation-specialist', 'compositor'];

test('every logo seat carries the whole standard through the door', () => {
  const std = fs.readFileSync(path.join(REPO,
    'docs/standards/logo-bans.md'), 'utf8');
  for (const seat of LOGO_SEATS) {
    const k = assemble(seat);
    assert.ok(k.rules.modules.some((m) => m.id === 'logo-bans'), seat);
    assert.ok(k.text.includes(std), `${seat} lacks the whole file`);
  }
});
test('the logo bans bind every agent, a slice is refused (4su)', () => {
  const reg = JSON.parse(fs.readFileSync(path.join(REPO,
    'org/model-door.json'), 'utf8'));
  const mod = reg.modules.find((m) => m.id === 'logo-bans');
  assert.equal(mod.roles, '*');
  assert.ok(reg.expectedStandards.includes('docs/standards/logo-bans.md'));
  const roster = fs.readdirSync(path.join(REPO, 'agents'));
  const std = fs.readFileSync(path.join(REPO,
    'docs/standards/logo-bans.md'), 'utf8');
  for (const a of roster) assert.ok(assemble(a).text.includes(std), a);
});
