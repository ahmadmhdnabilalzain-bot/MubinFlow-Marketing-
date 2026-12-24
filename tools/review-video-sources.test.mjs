// Review of the three-video-sources unit: every guide it added is
// opened by a call, the styles keep the owner's film guide, and the
// playbook's loudness-window command holds at any sample rate.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { forCall, ROOT } from './lib/actions.mjs';
import { opened } from './lib/actions-scan.mjs';

const STYLES = 'skills/motion-design/library/styles';
const ADDED = [...fs.readdirSync(path.join(ROOT, STYLES))
  .map((f) => `${STYLES}/${f}`),
  'skills/film-editor/playbooks/read-a-films-style.md',
  'skills/sound-designer/playbooks/tie-sound-to-picture.md'];
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
// as the door calls it for a step's row: the call's own words may only
// add Arabic (tools/lib/model-door.mjs)
const step = (declared, text) => forCall({ declared, text,
  only: ['arabic-wording'] }).record.opened.map((g) => g.file);

test('every added guide is opened by some action', () => {
  const known = opened(ROOT);
  assert.deepEqual(ADDED.filter((f) => !known.has(f)), []);
});

test('a motion script gets the index, and a named style its page', () => {
  const index = `${STYLES}/index.md`;
  assert.ok(step(['motion-script'], 'a clip').includes(index));
  const named = {
    'flat-and-line': 'in flat vector',
    'drawn-and-paper': 'a risograph look',
    'depth-and-material': 'an isometric town',
    'type-and-screen': 'a Swiss type grid',
    information: 'a map explainer',
  };
  for (const [file, text] of Object.entries(named)) {
    const page = `${STYLES}/${file}.md`;
    assert.ok(step(['motion-script'], text).includes(page), page);
    assert.ok(!step(['motion-script'], 'a clip').includes(page), page);
    assert.ok(!step(['caption'], text).includes(page), page);
  }
});

test('the reference and late-cut playbooks reach their calls', () => {
  assert.ok(step(['film-script'], 'edit it like this one').includes(
    'skills/film-editor/playbooks/read-a-films-style.md'));
  assert.ok(step(['music-sound'], 'a bed').includes(
    'skills/sound-designer/playbooks/tie-sound-to-picture.md'));
});

test('styles keep the owner film guide: 24 fps, titles move', () => {
  assert.match(read(`${STYLES}/index.md`), /24 frames a second/);
  for (const f of ADDED) {
    const t = read(f).replace(/\s+/g, ' ');
    assert.doesNotMatch(t, /(inside|in) (a )?30( fps)?\b/, f);
    assert.doesNotMatch(t, /still poster|long stillness/, f);
    assert.doesNotMatch(t, /hold the final poster a second/, f);
  }
});

test('the hits command gives 0.1 s windows at 44.1 kHz too', () => {
  const block = read('skills/film-editor/playbooks/read-a-films-style.md')
    .match(/```\n(ffmpeg [^`]*astats[^`]*)```/);
  assert.ok(block, 'the hits command is not one fenced block');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hits-'));
  const film = path.join(dir, 'f.wav');
  execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i',
    'sine=duration=2:sample_rate=44100', film]);
  const args = block[1].replace(/\\\n/g, ' ').trim().match(/"[^"]*"|\S+/g)
    .slice(1).map((a) => a === 'F' ? film : a.replace(/^"|"$/g, ''));
  const r = spawnSync('ffmpeg', args, { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stderr.match(/Peak_level=/g)?.length, 20);
});
