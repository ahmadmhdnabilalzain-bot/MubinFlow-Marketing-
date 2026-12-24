// FIX-LOGO: the rulings the logo, business kit and graphic packs follow.
// A removed stale phrase must not come back. The planted copy proves
// each rule can fail. Covers this unit's own files only.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { checkMaster } from '../skills/logo-designer/scripts/master-check.mjs';
import * as checks from '../skills/logo-designer/scripts/logo-checks.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const PACKS = ['logo-designer', 'business-kit-designer', 'graphic-designer'];
const EXTRA = [
  'skills/creative-director/frameworks/logo-identity.md',
  'skills/quality-reviewer/checklists/logo-sheet.md',
  'skills/quality-reviewer/library/measured-qc/design-print-qa.md',
  'skills/quality-reviewer/frameworks/judge-calibration.md',
  'docs/standards/skill-matrix-logo.md',
  'docs/standards/skill-matrix-business-kit-designer.md',
];

// Each rule: id, pattern, and the packs it covers (null = every file).
const LG = ['logo-designer'];
const BK = ['business-kit-designer'];
const re = (...parts) => new RegExp(parts.join('|'), 'i');
const RULES = [
  ['routes', re('(?<!mix )two routes', 'best two', 'never a third',
    'exactly two routes', 'third route'), LG],
  ['sold-alone', re('sold alone', 'logo-only', 'identity is another service'),
    [...LG, ...BK]],
  ['old-names', re('run-the-one-revision', 'build-two-routes'), null],
  ['price', re('AED 1,500', 'AED 10 \\(4hz\\)', 'price sheet date',
    "owner's fixed price", '4ml\\b'), [...LG, ...BK]],
  ['pending', re('\\[AU pending\\]'), null],
  ['native', re('native reader (settles|signs|checks)',
    'three-reader panel'), null],
  ['families', re('different model famil'), null],
  ['eu-card', re('EU standard', '20 mm minimum on a\\s+card'), BK],
  ['tracking', re("Tracking pixels or tracked links: the client's call"), BK],
  ['other-generators', re('midjourney', 'FLUX\\.1', 'Adobe Stock',
    'Firefly applies'), ['graphic-designer']],
  ['one-face', re('one script per face, facts on both',
    'one language per face is the default'), BK],
  ['shortened', re('Shortened for length: two of the five'), LG],
  ['commission', re('commission(ing)? (a|the) calligrapher'), null],
];

function files() {
  const out = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (p.endsWith('.md') && e.name !== 'sources.md') out.push(p);
    }
  };
  for (const p of PACKS) walk(path.join(ROOT, 'skills', p));
  for (const f of EXTRA) out.push(path.join(ROOT, f));
  return out;
}

export function stale(text, file) {
  const hits = [];
  for (const [id, re, packs] of RULES) {
    if (packs && !packs.some((p) => file.includes(`skills/${p}/`))) continue;
    if (re.test(text)) hits.push(id);
  }
  return hits;
}

test('no stale phrase in the unit files', () => {
  const bad = [];
  for (const f of files()) {
    const hits = stale(fs.readFileSync(f, 'utf8'), f);
    if (hits.length) bad.push(`${path.relative(ROOT, f)}: ${hits}`);
  }
  assert.deepEqual(bad, []);
});

test('planted stale text fails every rule', () => {
  const planted = {
    routes: ['skills/logo-designer/a.md', 'Show the best two routes.'],
    'sold-alone': ['skills/logo-designer/a.md', 'A logo sold alone.'],
    'old-names': ['skills/logo-designer/a.md', 'run-the-one-revision.md'],
    price: ['skills/business-kit-designer/a.md',
      'beyond three is AED 10 (4hz)'],
    pending: ['skills/graphic-designer/a.md', 'Arabic `[AU pending]`'],
    native: ['skills/graphic-designer/a.md', 'the three-reader panel'],
    families: ['skills/logo-designer/a.md', 'by different model families'],
    'eu-card': ['skills/business-kit-designer/a.md', 'the EU standard'],
    tracking: ['skills/business-kit-designer/a.md',
      "Tracking pixels or tracked links: the client's call"],
    'other-generators': ['skills/graphic-designer/a.md', 'a Midjourney file'],
    'one-face': ['skills/business-kit-designer/a.md',
      'one language per face is the default'],
    shortened: ['skills/logo-designer/a.md',
      'Shortened for length: two of the five routes'],
    commission: ['skills/creative-director/a.md', 'commission a calligrapher'],
  };
  for (const [id, [file, text]] of Object.entries(planted)) {
    assert.ok(stale(text, file).includes(id), `rule ${id} did not fire`);
  }
});

test('the revision rule has one source, and a swap counts as a round', () => {
  const rules = read('skills/logo-designer/frameworks/revision-rules.md');
  assert.match(rules, /swap to another route counts as one round/);
  assert.ok(fs.existsSync(path.join(ROOT,
    'skills/logo-designer/playbooks/run-the-revision-rounds.md')));
  assert.ok(!fs.existsSync(path.join(ROOT,
    'skills/logo-designer/playbooks/run-the-one-revision.md')));
});

test('the card pack states the ban-compliant numbers', () => {
  const card = read(
    'skills/business-kit-designer/playbooks/make-the-business-card.md');
  assert.match(card, /90 x 50 mm/);
  assert.match(card, /at most 14 mm/);
  assert.match(card, new RegExp('two by default \\(4tb\\); where the client'
    + ' chose English and\\s+Arabic, one on each'));
  const spec = read(
    'skills/business-kit-designer/frameworks/kit-spec-table.md');
  assert.match(spec, /6 to 8 mm/);
});

test('removed card patterns stay removed', () => {
  const dir = path.join(ROOT, 'skills/business-kit-designer/frameworks');
  const gone = {
    'card-library-commerce.md': ['F1', 'G4', 'G5'],
    'card-library-uae-sectors.md': ['C3', 'C4', 'O2', 'P2', 'T4'],
    'card-library-studios-and-services.md':
      ['M3', 'A4', 'A2', 'D2', 'K5', 'E4'],
  };
  for (const [f, ids] of Object.entries(gone)) {
    const t = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const id of ids) {
      assert.doesNotMatch(t, new RegExp(`^### ${id} `, 'm'));
    }
  }
});

test('code defaults follow the rulings', () => {
  const g = (c) => `<g fill="${c}"/>`;
  const three = `<svg viewBox="0 0 1 1">${g('#111111')}${g('#222222')}`
    + `${g('#333333')}</svg>`;
  const f = checkMaster(three).findings;
  assert.ok(f.some((x) => x.startsWith('3 colours')));
  assert.equal(checks.fee, undefined, 'no fee function (R2)');
});
