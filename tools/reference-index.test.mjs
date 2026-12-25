// LEDGER 4oq: every reference carries its business sector, and agents
// look references up by kind, sector and aspect instead of reading them
// all. Each rule fails when it is broken: a missing or unknown sector,
// a lookup that returns another sector, an unknown sector or kind that
// falls back to everything, a twin that drifts, a blank picture.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { register } from 'tsx/esm/api';
import {
  NOT_A_SECTOR, SECTORS, blankListNow, blankProblems, idsOfKind,
  referencesFor, sectorNote, sectorProblems,
  filmIds,
} from './lib/reference-index.mjs';
import { referencesOf, visualShownProblems } from './lib/visual-floor.mjs';
import { parseArgs } from './floor-all.mjs';

register();
const c = await import('../packages/contract/src/index.ts');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const raw = JSON.parse(fs.readFileSync(path.join(root,
  'org/visual-evidence.json'), 'utf8'));
const floor = JSON.parse(fs.readFileSync(path.join(root,
  'org/reference-floor.json'), 'utf8'));
const byId = new Map(raw.entries.map((e) => [e.id, e]));
const KINDS = floor.kinds;
const copy = () => structuredClone(raw);

test('every evidence entry has known sectors', () => {
  assert.equal(SECTORS.length, 22);
  assert.deepEqual(sectorProblems(raw), []);
  for (const e of raw.entries.filter((x) => !x.retired)) {
    assert.ok(e.sectors.length > 0, e.id);
    assert.ok(!e.sectors.includes('general'), e.id);
  }
  const gone = raw.entries.filter((x) => x.retired);
  assert.equal(gone.length, 7);
  for (const e of gone) {
    assert.equal(e.retired, 'no sector');
    assert.equal(e.sectors, undefined, e.id);
  }
});

test('every reference of the floor list has an entry to carry one', () => {
  for (const k of KINDS) {
    for (const id of idsOfKind(k).filter((x) => !filmIds.has(x))) {
      assert.ok(byId.has(id), `${k} ${id}`);
    }
  }
});

test('a retired entry is skipped by every lookup', () => {
  const id = raw.entries.find((x) => x.retired).id;
  assert.ok(!referencesFor({ kind: 'post' }, raw).ids.includes(id));
  assert.ok(!referencesFor({ kind: 'post', sector: 'health' }, raw).ids
    .includes(id));
  const r = copy();
  delete r.entries.find((x) => x.id === id).retired;
  assert.match(sectorProblems(r)[0], new RegExp(`${id}: no sectors`));
  assert.ok(referencesOf('post', undefined, raw).length > 0);
});

test('fault: a missing sector fails', () => {
  const r = copy();
  delete r.entries[3].sectors;
  assert.match(sectorProblems(r)[0], /no sectors/);
  r.entries[3].sectors = [];
  assert.match(sectorProblems(r)[0], /no sectors/);
});

test('fault: an unknown sector fails', () => {
  const r = copy();
  r.entries[5].sectors = ['health', 'dentistry'];
  assert.match(sectorProblems(r)[0], /unknown sector dentistry/);
  r.entries[5].sectors = ['health', 'health'];
  assert.match(sectorProblems(r)[0], /a sector twice/);
});

test('fault: a general label fails', () => {
  const r = copy();
  r.entries[2].sectors = ['general'];
  assert.match(sectorProblems(r)[0], /general is not a sector/);
  assert.deepEqual(c.marketingSectorProblems(r), sectorProblems(r));
  assert.throws(() => referencesFor({ kind: 'page', sector: 'general' },
    raw), /general is not a sector/);
  assert.equal(NOT_A_SECTOR, 'general');
});

test('by sector: only that sector, in list order', () => {
  for (const kind of KINDS) {
    const all = referencesFor({ kind }, raw);
    for (const sector of SECTORS) {
      const r = referencesFor({ kind, sector }, raw);
      for (const e of r.entries) {
        assert.ok(e.sectors.includes(sector), `${kind} ${sector} ${e.id}`);
      }
      const want = all.ids.filter((id) => byId.get(id).sectors
        .includes(sector));
      assert.deepEqual(r.ids, want, `${kind} ${sector}`);
      assert.equal(r.sectorKnown, true);
    }
  }
});

test('fault: a lookup that ignores the sector is caught', () => {
  const r = referencesFor({ kind: 'page', sector: 'health' }, raw);
  assert.ok(r.ids.length > 0);
  assert.ok(r.ids.length < referencesFor({ kind: 'page' }, raw).ids.length);
  assert.ok(r.ids.every((id) => byId.get(id).sectors.includes('health')));
  assert.ok(!r.ids.includes('stripe.com'));
});

test('no sector: the whole list, sector unknown', () => {
  const r = referencesFor({ kind: 'page' }, raw);
  assert.equal(r.sectorKnown, false);
  assert.equal(r.sector, null);
  assert.deepEqual(r.ids, idsOfKind('page').filter((id) =>
    byId.get(id).pictures?.length > 0 && !byId.get(id).notSeen));
  assert.deepEqual(referencesOf('page'), idsOfKind('page'));
  assert.match(sectorNote(undefined, 0), /^sector unknown/);
  assert.match(sectorNote('health', 7), /sector health.*7 references/);
});

test('an unknown sector, kind or aspect throws, no fallback', () => {
  assert.throws(() => referencesFor({ kind: 'page', sector: 'dentistry' },
    raw), /unknown sector dentistry/);
  assert.throws(() => referencesFor({ kind: 'poster', sector: 'health' },
    raw), /unknown kind poster/);
  assert.throws(() => referencesFor({ kind: 'logo', aspect: 'motion' },
    raw), /unknown aspect motion for logo/);
  assert.throws(() => referencesOf('page', 'dentistry'),
    /unknown sector dentistry/);
  assert.throws(() => parseArgs(['--kind', 'page', '--job', 'j',
    '--subject', 's', '--out', 'o.json', '--sector', 'dentistry',
    '--ours', 'a.png', '--said', 'what I made']),
  /unknown sector dentistry/);
});

test('an aspect returns the pictures of that aspect only', () => {
  const r = referencesFor({ kind: 'page', sector: 'health',
    aspect: 'layout' }, raw);
  assert.ok(r.pictures.length > 0);
  const want = r.ids.flatMap((id) => byId.get(id).aspects.layout.pictures);
  assert.deepEqual(r.pictures, want);
  const none = referencesFor({ kind: 'page', sector: 'health' }, raw);
  assert.ok(none.pictures.length > r.pictures.length);
});

test('a sector with no entry of the kind is empty, not everything', () => {
  const r = referencesFor({ kind: 'page', sector: 'automotive' }, raw);
  assert.equal(r.sectorKnown, true);
  assert.deepEqual(r.ids, []);
});

const combos = () => KINDS.flatMap((kind) => [undefined, 'health',
  'food-drink'].flatMap((sector) => [undefined,
  ...(floor.aspects[kind] ?? [])].map((aspect) => ({ kind, sector,
  aspect }))));
const strip = (q) => Object.fromEntries(Object.entries(q).filter(
  ([, v]) => v !== undefined));

test('twins agree on every kind, sector and aspect', () => {
  for (const q of combos()) {
    assert.deepEqual(c.marketingReferencesFor(strip(q), raw),
      referencesFor(strip(q), raw), JSON.stringify(q));
  }
  for (const q of [{ kind: 'x' }, { kind: 'page', sector: 'x' },
    { kind: 'logo', aspect: 'motion' }]) {
    assert.throws(() => c.marketingReferencesFor(q, raw));
    assert.throws(() => referencesFor(q, raw));
  }
  assert.deepEqual(c.MARKETING_SECTORS, SECTORS);
  assert.deepEqual(c.marketingSectorProblems(raw), sectorProblems(raw));
  const bad = copy();
  bad.entries[0].sectors = ['nope'];
  assert.deepEqual(c.marketingSectorProblems(bad), sectorProblems(bad));
  assert.equal(c.marketingSectorNote('health', 4), sectorNote('health', 4));
  assert.equal(c.marketingSectorNote(undefined, 4),
    sectorNote(undefined, 4));
});

test('referencesOf and its twin agree, with and without a sector', () => {
  for (const kind of KINDS) {
    for (const sector of [undefined, 'health', 'events']) {
      assert.deepEqual(referencesOf(kind, sector, raw),
        c.marketingReferencesOf(kind, sector, raw).map((r) => r.id),
        `${kind} ${sector}`);
    }
  }
});

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ref-index-'));
const POINTS = ['imagery', 'type', 'colour', 'layout', 'motion',
  'navigation', 'interaction', 'speed', 'phone'];
const verdictFor = (kind, ids) => ({ kind, subject: 's1', version: 'v1',
  outcome: 'pass', at: '2026-12-18T09:00:00.000Z', cd: { pass: true },
  references: ids.map((id) => ({ id })), notSeen: [],
  ours: Object.fromEntries(POINTS.map((p) => [p, 5])),
  aspects: Object.fromEntries(floor.aspects[kind].map((a) => [a, { ours: 5,
    refs: Object.fromEntries(ids.map((id) => [id, 5])) }])) });

test('the shown rule follows the sector, and fails closed', () => {
  const kind = 'page';
  const mine = referencesOf(kind, 'health', raw);
  const ev = Object.fromEntries(idsOfKind(kind).map((id) => [id,
    Object.assign(['a.png'], { aspects: Object.fromEntries(
      floor.aspects[kind].map((a) => [a, 'pictures'])) })]));
  const want = { kind, subject: 's1', version: 'v1', sector: 'health' };
  const asked = [verdictFor(kind, mine)];
  const flow = visualShownProblems(asked, want, ev, 'shown');
  const twin = c.marketingVisualShownProblems(asked, want, ev, 'shown',
    undefined, raw);
  assert.deepEqual(flow, twin);
  assert.deepEqual(flow, []);
  const whole = visualShownProblems(asked, { ...want, sector: undefined },
    ev, 'shown');
  assert.ok(whole.length > 0, 'a sector verdict does not clear the list');
  assert.ok(mine.length < idsOfKind(kind).length);
  void dir;
});

test('no evidence aspect points at a picture marked blank', () => {
  const blank = blankListNow();
  assert.ok(blank.length > 200, 'the merged list is read');
  assert.ok(blank.includes('lab/w-hx-d/shots/shaders/azure-lilac-vortex/'
    + 'phone.png'));
  assert.deepEqual(blankProblems(raw, blank), []);
});

test('fault: a blank-list line of the merged format is read', () => {
  const f = path.join(dir, 'still.md');
  fs.writeFileSync(f, '- d2 cursors/aero-arrow desktop blank: x\n');
  assert.deepEqual(blankListNow({ MF_BLANK_LIST: f }),
    ['lab/w-hx-d2/shots/cursors/aero-arrow/desktop.png']);
  const r = copy();
  r.entries[0].pictures.push('lab/w-hx-d2/shots/cursors/aero-arrow/'
    + 'desktop.png');
  assert.equal(blankProblems(r, blankListNow({ MF_BLANK_LIST: f })).length,
    1);
});

test('fault: an aspect that points at a blank picture fails', () => {
  const e = raw.entries.find((x) => x.aspects?.layout?.pictures?.length);
  const pic = e.aspects.layout.pictures[0];
  const f = path.join(dir, 'blank.md');
  fs.writeFileSync(f, `- ${pic}: stage blank\n`);
  const got = blankProblems(raw, blankListNow({ MF_BLANK_LIST: f }));
  assert.ok(got.some((l) => l.includes(`${e.id}: layout`)), got.join('\n'));
  assert.deepEqual(blankListNow({ MF_BLANK_LIST: path.join(dir, 'no') }),
    []);
});
