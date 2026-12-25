process.env.MF_USAGE_SERVICE ??= 'website';
// The floor of the whole reference list (LEDGER 4nt, 4lc): the flow
// tools hold the contract's rule, the owner sees nothing without a
// passing verdict, and each rule fails when it is broken (a missing
// reference, a verdict below one reference, another version, a
// reference not seen).
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { register } from 'tsx/esm/api';
import {
  coverageProblems, evidenceOf, kindOfArtifact, pictureVersion,
  referencesOf, visualShownProblems,
} from './lib/visual-floor.mjs';
import {
  evidenceFile, passVisualRow, visualVerdictFile,
} from './lib/floor-testkit.mjs';
import { ownerShowProblems } from './owner-show.mjs';
import { parseArgs, picturesOf } from './floor-all.mjs';

register();
const c = await import('../packages/contract/src/index.ts');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'visual-floor-'));
const PIC = path.join(root, 'docs/references/owner-heroes/owner-r1.jpg');
const KIND = 'card-page';
const ids = referencesOf(KIND);
const at = 'shown';
evidenceFile(dir, [KIND]);
const ev = evidenceOf(JSON.parse(fs.readFileSync(
  process.env.MF_VISUAL_EVIDENCE, 'utf8')));
const want = { kind: KIND, subject: 'k1', version: 'v1' };
const show = (v, e = ev, w = want) => [...visualShownProblems(v, w, e, at)];
const tool = path.join(root, 'tools/owner-show.mjs');
const owner = (...a) => spawnSync('node', ['--import', 'tsx', tool, ...a],
  { encoding: 'utf8', cwd: root });

test('the flow\'s rule is the contract\'s rule', () => {
  const good = passVisualRow(KIND, 'k1', 'v1');
  const miss = { ...good, references: good.references.slice(1) };
  const low = { ...good, outcome: 'fail' };
  const other = { ...good, version: 'v0' };
  const late = { ...good, cd: undefined, at: '2026-12-18T09:00:00.000Z' };
  const rows4oh = [[late], [{ ...late, cd: { pass: false } }],
    [{ ...late, cd: { pass: true } }], [{ ...good, cd: { pass: false } }]];
  for (const rows of [[], [good], [miss], [low], [other], [low, good],
    ...rows4oh]) {
    for (const e of [ev, {}, { [ids[0]]: ['x.png'] }]) {
      for (const w of [want, { ...want, version: 'v2' }]) {
        assert.deepEqual(visualShownProblems(rows, w, e, at),
          c.marketingVisualShownProblems(rows, w, e, at));
      }
    }
  }
  assert.deepEqual(referencesOf(KIND),
    c.marketingReferencesOf(KIND).map((r) => r.id));
  assert.equal(kindOfArtifact('business-kit'),
    c.marketingVisualKindOf('business-kit'));
});

test('fault: no verdict at all', () => {
  assert.match(show([])[0], /no passing verdict/);
});

test('fault: a verdict that left out a reference with pictures', () => {
  const good = passVisualRow(KIND, 'k1', 'v1');
  const miss = { ...good, references: good.references.slice(1) };
  assert.match(show([miss])[0], /out of date .*not judged beside/);
  assert.deepEqual(show([good]), []);
});

test('fault: a verdict below one reference', () => {
  const low = { ...passVisualRow(KIND, 'k1', 'v1'), outcome: 'fail' };
  assert.match(show([low])[0], /no passing verdict/);
});

test('fault: a verdict of another version', () => {
  const old = passVisualRow(KIND, 'k1', 'v0');
  assert.match(show([old])[0], /no passing verdict/);
});

test('fault: a reference not seen blocks a pass until it is named', () => {
  const [first] = ids;
  const half = { ...ev };
  delete half[first];
  const unaware = { ...passVisualRow(KIND, 'k1', 'v1'),
    references: passVisualRow(KIND, 'k1', 'v1').references.slice(1) };
  assert.match(coverageProblems(unaware, half).join(),
    /not seen and not named/);
  assert.deepEqual(coverageProblems(unaware, half, [first]), []);
});

test('a missing evidence file means nothing is seen', () => {
  assert.deepEqual(evidenceOf(null), {});
  assert.deepEqual(evidenceOf({ references: [{ id: 'a', pictures: [] }] }),
    {});
});

test('owner-show refuses without a verdict, and with a bad one', async () => {
  assert.match((await ownerShowProblems(PIC, undefined)).join(),
    /no verdict given/);
  const none = path.join(dir, 'nope.json');
  assert.match((await ownerShowProblems(PIC, none)).join(),
    /no verdict given/);
  const fail = visualVerdictFile(dir, 'fail.json', { kind: KIND,
    subject: 'k1', version: pictureVersion(PIC), ours: 4 });
  assert.match((await ownerShowProblems(PIC, fail)).join(),
    /no passing verdict/);
});

test('owner-show refuses a verdict of another picture', async () => {
  const other = visualVerdictFile(dir, 'other.json', { kind: KIND,
    subject: 'k1', version: 'sha256:0000000000000000', ours: 9 });
  assert.match((await ownerShowProblems(PIC, other)).join(),
    /no passing verdict/);
});

test('owner-show refuses a verdict that skipped a reference', async () => {
  const f = visualVerdictFile(dir, 'skip.json', { kind: KIND,
    subject: 'k1', version: pictureVersion(PIC), ours: 9, skip: [ids[0]] });
  // the verdict named the reference as not seen, so it cannot be a pass
  assert.equal(JSON.parse(fs.readFileSync(f, 'utf8')).outcome, 'fail');
  assert.match((await ownerShowProblems(PIC, f)).join(),
    /no passing verdict/);
});

test('owner-show stages a picture with its passing verdict', () => {
  const f = visualVerdictFile(dir, 'pass.json', { kind: KIND,
    subject: 'k1', version: pictureVersion(PIC), ours: 9 });
  const out = path.join(dir, 'staged');
  const r = owner(PIC, '--verdict', f, '--out', out);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /STAGED /);
  assert.ok(fs.existsSync(path.join(out, path.basename(PIC))));
});

test('owner-show stages nothing when it refuses', () => {
  const out = path.join(dir, 'staged-none');
  const r = owner(PIC, '--out', out);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /REFUSED floor of the whole list/);
  assert.ok(!fs.existsSync(out));
});

test('the judge tool judges only pictures it can read', () => {
  const f = path.join(dir, 'a.png');
  fs.writeFileSync(f, 'x');
  const e = { [ids[0]]: [f] };
  assert.deepEqual(Object.keys(picturesOf(KIND, e, dir).pictures),
    [ids[0]]);
  // listed (or held by hash) but not on this machine: no silent skip
  const gone = { ...e, [ids[1]]: [path.join(dir, 'gone.png')] };
  assert.throws(() => picturesOf(KIND, gone, dir), /not on this machine/);
  assert.throws(() => parseArgs(['--kind', 'nothing', '--job', 'INT-x',
    '--subject', 's', '--out', 'o', '--ours', 'a.png',
    '--said', 'what I made']), /no reference/);
  assert.throws(() => parseArgs(['--kind', KIND]), /--job is required/);
});

test('every kind of piece has a reference to be judged beside', () => {
  for (const k of c.MARKETING_FLOOR_PIECE_KINDS) {
    assert.ok(referencesOf(k).length > 0, k);
  }
});

test('4nu the gate reads the category\'s aspects and refuses a gap', () => {
  const good = passVisualRow(KIND, 'k1', 'v1');
  const open = { ...ev, [ids[0]]: evidenceOf({ references: { x: {
    pictures: ['p'], aspects: { type: { pictures: ['t'] } } } } }).x };
  assert.match(show([good], open)[0], /category not closed: .* lacks /);
  assert.deepEqual(show([good]), []);
  assert.deepEqual(show([good], open), c.marketingVisualShownProblems(
    [good], want, open, at));
});

test('4nu a piece below one aspect of one reference does not pass',
  async () => {
    const f = visualVerdictFile(dir, 'aspect.json', { kind: KIND,
      subject: 'k1', version: pictureVersion(PIC), ours: 9 });
    const v = JSON.parse(fs.readFileSync(f, 'utf8'));
    assert.equal(v.outcome, 'pass');
    const asp = { ...v.aspects, texture: { ours: 3,
      refs: v.aspects.texture.refs } };
    const lie = path.join(dir, 'aspect-lie.json');
    fs.writeFileSync(lie, JSON.stringify({ ...v, aspects: asp }));
    assert.match((await ownerShowProblems(PIC, lie)).join(),
      /aspect falls are not what falls short|outcome/);
    const honest = { ...v, aspects: asp, outcome: 'fail',
      aspectFalls: [{ aspect: 'texture', ours: 3, floor: 6 }] };
    const ok = path.join(dir, 'aspect-fail.json');
    fs.writeFileSync(ok, JSON.stringify(honest));
    assert.match((await ownerShowProblems(PIC, ok)).join(),
      /no passing verdict/);
  });

test('4nu an aspect nobody judged on ours blocks the pass', () => {
  const thin = passVisualRow(KIND, 'k1', 'v1');
  delete thin.aspects.texture;
  assert.match(show([thin])[0], /texture was not judged on ours/);
});

test('the real org/visual-evidence.json is read, notSeen is not seen', () => {
  const raw = JSON.parse(fs.readFileSync(path.join(root,
    'org/visual-evidence.json'), 'utf8'));
  const got = evidenceOf(raw);
  assert.deepEqual(Object.keys(got), Object.keys(
    c.marketingVisualEvidenceOf(raw)));
  // a category rival's site is evidence for its category's bar (4hl),
  // judged beside no kind (group category-rivals, no kinds): it must
  // be an account of the rivals file
  const rivals = new Set(JSON.parse(fs.readFileSync(path.join(root,
    'org/category-rivals.json'), 'utf8')).categories.flatMap((x) =>
    x.accounts.map((a) => a.handle)));
  for (const e of raw.entries) {
    const inFloor = referencesOf('post').concat(referencesOf('card-page'),
      referencesOf('report'), referencesOf('page'), referencesOf('logo'),
      referencesOf('ui-component')).includes(e.id);
    assert.ok(inFloor || rivals.has(e.id),
      `${e.id} is in no kind of the floor and no category's rivals`);
    assert.ok(!(inFloor && rivals.has(e.id)), `${e.id} is both`);
    if (e.notSeen) assert.equal(got[e.id], undefined, e.id);
    else assert.equal(got[e.id].length,
      e.pages.flatMap((p) => p.pictures).length, e.id);
  }
});
