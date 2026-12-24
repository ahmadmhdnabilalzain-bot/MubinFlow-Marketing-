// What a kind of piece is told (W-SITE-RULES part 2): web floor checks go
// to web pages only, retired references are never named, the headline
// line says what the code counts, and speed pass lines follow 5bb.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { register } from 'tsx/esm/api';

register();
const { buildJudgeStandards } = await import('./lib/judge-standards.mjs');
const c = await import('../packages/contract/src/index.ts');
const json = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const files = buildJudgeStandards('.');
const general = json('org/floor-guidelines.json').general;
const said = (id) => general.find((g) => g.id === id).sentence.join(' ');
const block = (kind) => c.marketingStandardsBlock({ kind,
  guidelines: general.map((g) => ({ id: g.id,
    sentence: g.sentence.join(' ') })) });

test('web floor checks go to web pages only', () => {
  for (const kind of ['post', 'story', 'ad', 'logo', 'email']) {
    assert.doesNotMatch(block(kind), /^- (speed|phone|nav|layout)-/m, kind);
    // a bare logo carries no page or picture floor check at all
    if (kind === 'logo') {
      assert.doesNotMatch(block(kind),
        /^- (img|type|colour|content)-/m, kind);
    } else {
      assert.match(block(kind), /^- colour-text-contrast:/m, kind);
    }
  }
  for (const kind of ['page', 'card-page', 'concept']) {
    assert.match(block(kind), /^- speed-lcp:/m, kind);
    assert.match(block(kind), /^- nav-phone-menu:/m, kind);
  }
});

test('a retired reference is named to no one', () => {
  const gone = json('org/visual-evidence.json').entries
    .filter((e) => e.retired).map((e) => e.id).sort();
  assert.ok(gone.length > 0);
  assert.deepEqual([...json('org/reference-floor.json').retired].sort(),
    gone);
  for (const kind of c.MARKETING_FLOOR_PIECE_KINDS) {
    const ids = c.marketingReferencesOf(kind).map((r) => r.id);
    assert.deepEqual(ids.filter((id) => gone.includes(id)), [], kind);
  }
});

test('the headline line says what the code counts', () => {
  for (const kind of ['post', 'ad', 'story']) {
    const t = files[`standards-${kind}.md`].replace(/\s+/g, ' ');
    assert.match(t, /A headline of 8 words or more fails/, kind);
  }
});

test('5bb: page weight is an aim; a slow page is the fail', () => {
  assert.match(said('speed-page-weight'), /2 MB is the aim/);
  assert.match(said('speed-page-weight'), /alone fails nothing/);
  assert.match(said('speed-layout-shift'), /200 ms/);
  assert.match(said('speed-lcp'), /2\.5 s or less/);
});

test('a kind that starts with a vowel sound takes "an"', () => {
  for (const [name, text] of Object.entries(files)) {
    assert.doesNotMatch(text, /\b[Aa] (ad|email)\b/, name);
  }
  assert.match(files['standards-ad.md'], /^# Standards for an ad$/m);
  assert.match(files['standards-email.md'], /beside an email, in/);
});
