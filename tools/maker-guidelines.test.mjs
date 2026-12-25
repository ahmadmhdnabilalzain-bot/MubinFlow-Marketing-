// Owner rule: everyone involved has the same guidelines. The makers and
// the creative director all hold the review bar, design-foundations and
// studio-catalogue; a planted removal is named.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { assemble as assembleRaw, REPO } from './lib/model-door.mjs';
// every call names a service (4tz); the website carries every module
const assemble = (r, root, o) => assembleRaw(r, root,
  { service: 'website', ...o });
import {
  allGaps, allReviewerGaps, BAR_FILE, gapsOf, reviewerGaps, WHO,
} from './lib/maker-guidelines.mjs';
import { ARG_LIMIT, fileArgs } from './lib/claude-spawn.mjs';
import path from 'node:path';
import { build, OUT } from './lib/review-bar.mjs';

const door = JSON.parse(fs.readFileSync(`${REPO}/org/model-door.json`,
  'utf8'));
const mdOf = (a) => fs.readFileSync(`${REPO}/agents/${a}/agent.md`, 'utf8');

test('thirteen makers and the director are named', () => {
  assert.equal(WHO.length, 14);
  assert.ok(WHO.includes('film-editor') && WHO.includes('copywriter'));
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
    assert.match(t, /Pass mark 90 of 100/, a);
    assert.match(t, /Sign-off: must pass/, a);
  }
});

test('planted: a maker without design-foundations is named', () => {
  const md = mdOf('copywriter').replace(
    /^\s+- "\.\.\/\.\.\/skills\/design-foundations"\n/m, '');
  assert.deepEqual(gapsOf(md, door.modules), ['design-foundations']);
});

test('planted: a maker without the studio catalogue is named', () => {
  const md = mdOf('film-editor').replace(
    /^\s+- "\.\.\/\.\.\/skills\/studio-catalogue"\n/m, '');
  assert.deepEqual(gapsOf(md, door.modules), ['studio-catalogue']);
});

test('planted: no review-bar module in the door is named', () => {
  const mods = door.modules.filter((m) => m.id !== 'review-bar');
  assert.deepEqual(gapsOf(mdOf('film-editor'), mods), ['review-bar']);
  const sliced = door.modules.map((m) => (m.id === 'review-bar'
    ? { ...m, roles: ['copywriter'] } : m));
  assert.deepEqual(gapsOf(mdOf('film-editor'), sliced), ['review-bar']);
});

test('the director and the quality reviewer hold every craft pack', () => {
  assert.deepEqual(allReviewerGaps(REPO), {});
});

test('planted: a reviewer without a maker pack is named', () => {
  const drop = (id, pack) => mdOf(id).replace(
    new RegExp(`^\\s+- "\\.\\./\\.\\./skills/${pack}"\\n`, 'm'), '');
  assert.deepEqual(reviewerGaps(drop('creative-director', 'colour-grading'),
    'creative-director'), ['colour-grading']);
  assert.deepEqual(reviewerGaps(drop('quality-reviewer', 'elevenlabs'),
    'quality-reviewer'), ['elevenlabs']);
  assert.deepEqual(reviewerGaps(drop('quality-reviewer', 'web-library'),
    'quality-reviewer'), ['web-library']);
});

// The door text goes to the model as a system prompt. Over ARG_LIMIT it
// must reach the command by file, never as one argument (E2BIG).
test('every agent door text over the limit reaches the CLI by file', () => {
  for (const a of fs.readdirSync(`${REPO}/agents`)) {
    const text = assemble(a).text;
    const { args, files } = fileArgs(['-p', '--system-prompt', text]);
    try {
      if (Buffer.byteLength(text) > ARG_LIMIT) {
        assert.equal(args[1], '--system-prompt-file', a);
        assert.equal(fs.readFileSync(files[0], 'utf8'), text, a);
        assert.ok(!args.includes(text), a);
      } else assert.equal(args[1], '--system-prompt', a);
    } finally {
      for (const f of files) fs.rmSync(path.dirname(f), { recursive: true });
    }
  }
});

test('planted: a prompt over the limit is never one argument', () => {
  const big = 'x'.repeat(ARG_LIMIT + 1);
  const { args, files } = fileArgs(['--system-prompt', big]);
  assert.equal(args[0], '--system-prompt-file');
  assert.ok(args.every((x) => x.length < 1000));
  for (const f of files) fs.rmSync(path.dirname(f), { recursive: true });
});
