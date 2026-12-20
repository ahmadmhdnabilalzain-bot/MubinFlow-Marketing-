// Owner rule: everyone involved has the same guidelines. The makers and
// the creative director all hold the review bar, design-foundations and
// studio-catalogue; a planted removal is named.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { assemble, REPO } from './lib/model-door.mjs';
import {
  allGaps, allReviewerGaps, BAR_FILE, gapsOf, reviewerGaps, WHO,
} from './lib/maker-guidelines.mjs';
import { build, OUT } from './lib/review-bar.mjs';

const door = JSON.parse(fs.readFileSync(`${REPO}/org/model-door.json`,
  'utf8'));
const mdOf = (a) => fs.readFileSync(`${REPO}/agents/${a}/agent.md`, 'utf8');

test('thirteen makers and the director are named', () => {
  assert.equal(WHO.length, 14);
  assert.ok(WHO.includes('sound-designer') && WHO.includes('copywriter'));
});

test('every maker and the director hold all three', () => {
  assert.deepEqual(allGaps(REPO), {});
});

test('the review bar is current and reaches every agent whole', () => {
  assert.equal(fs.readFileSync(`${REPO}/${OUT}`, 'utf8'), build(REPO));
  assert.equal(BAR_FILE, OUT);
  for (const a of WHO) {
    const t = assemble(a).text;
    assert.match(t, /The creative director's review bar/, a);
    assert.match(t, /Pass mark 80 of 100/, a);
    assert.match(t, /Sign-off: must pass/, a);
  }
});

test('planted: a maker without design-foundations is named', () => {
  const md = mdOf('copywriter').replace(
    /^\s+- "\.\.\/\.\.\/skills\/design-foundations"\n/m, '');
  assert.deepEqual(gapsOf(md, door.modules), ['design-foundations']);
});

test('planted: a maker without the studio catalogue is named', () => {
  const md = mdOf('sound-designer').replace(
    /^\s+- "\.\.\/\.\.\/skills\/studio-catalogue"\n/m, '');
  assert.deepEqual(gapsOf(md, door.modules), ['studio-catalogue']);
});

test('planted: no review-bar module in the door is named', () => {
  const mods = door.modules.filter((m) => m.id !== 'review-bar');
  assert.deepEqual(gapsOf(mdOf('colourist'), mods), ['review-bar']);
  const sliced = door.modules.map((m) => (m.id === 'review-bar'
    ? { ...m, roles: ['copywriter'] } : m));
  assert.deepEqual(gapsOf(mdOf('colourist'), sliced), ['review-bar']);
});

test('the director and the quality reviewer hold every craft pack', () => {
  assert.deepEqual(allReviewerGaps(REPO), {});
});

test('planted: a reviewer without a maker pack is named', () => {
  const drop = (id, pack) => mdOf(id).replace(
    new RegExp(`^\\s+- "\\.\\./\\.\\./skills/${pack}"\\n`, 'm'), '');
  assert.deepEqual(reviewerGaps(drop('creative-director', 'colourist'),
    'creative-director'), ['colourist']);
  assert.deepEqual(reviewerGaps(drop('quality-reviewer', 'elevenlabs'),
    'quality-reviewer'), ['elevenlabs']);
  assert.deepEqual(reviewerGaps(drop('quality-reviewer', 'web-library'),
    'quality-reviewer'), ['web-library']);
});

// The door text goes to the model as one --system-prompt argument, and
// Linux caps one argument at 131072 bytes (E2BIG). Keep clear of it.
test('the door text of every agent stays under 120000 bytes', () => {
  for (const a of fs.readdirSync(`${REPO}/agents`)) {
    const n = Buffer.byteLength(assemble(a).text);
    assert.ok(n < 120000, `${a}: ${n} bytes`);
  }
});
