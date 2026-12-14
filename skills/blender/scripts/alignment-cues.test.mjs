// Checks alignment-cues.mjs: both input shapes, the letter table, gaps,
// bad input, and that its output feeds viseme-keys.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { toCues, shapeOf, readCharacters, run } from './alignment-cues.mjs';
import { loadCues, plan, parseArgs } from './viseme-keys.mjs';

const chars = (s, step = 0.1, from = 0.1) => [...s].map((c, i) => ({
  text: c, start: +(from + i * step).toFixed(3),
  end: +(from + (i + 1) * step).toFixed(3) }));
const values = (o) => o.mouthCues.map((c) => c.value).join('');

test('letters map to the shapes in the pack', () => {
  const want = { 'م': 'A', 'ب': 'A', 'ف': 'G', 'ل': 'H', 'و': 'F',
    'ا': 'D', 'ع': 'D', 'ح': 'C', 'ت': 'B', 'ي': 'B', ' ': 'X',
    p: 'A', f: 'G', l: 'H', o: 'E' };
  for (const [ch, shape] of Object.entries(want)) {
    assert.equal(shapeOf(ch), shape, ch);
  }
  assert.equal(shapeOf('ّ'), null, 'shadda is skipped');
});

test('forced-alignment shape: a word becomes cues with rests', () => {
  const out = toCues({ characters: chars('مرحبا') });
  assert.equal(values(out), 'XABCAD' + 'X');
  assert.equal(out.mouthCues[0].start, 0);
  const cues = out.mouthCues;
  for (let i = 1; i < cues.length; i++) {
    assert.ok(cues[i].start >= cues[i - 1].end - 1e-9, 'cues in order');
  }
});

test('speech-with-timestamps shape gives the same cues', () => {
  const list = chars('مرحبا');
  const ts = { alignment: { characters: list.map((c) => c.text),
    character_start_times_seconds: list.map((c) => c.start),
    character_end_times_seconds: list.map((c) => c.end) } };
  assert.deepEqual(toCues(ts), toCues({ characters: list }));
  assert.equal(readCharacters(ts).length, 5);
});

test('a long gap becomes a rest; a short one holds the shape', () => {
  const a = [...chars('ب', 0.1, 0.1), ...chars('ا', 0.1, 0.9)];
  assert.match(values(toCues({ characters: a })), /ADX$|AXDX$/);
  assert.ok(values(toCues({ characters: a }, 0.12)).includes('AXD'));
  assert.ok(!values(toCues({ characters: a }, 2)).includes('AXD'));
});

test('repeated shapes merge and bad input is refused', () => {
  assert.equal(values(toCues({ characters: chars('بم') })), 'XAX');
  assert.throws(() => toCues({}), /no characters/);
  assert.throws(() => toCues({ characters: [{ text: 'ب', start: 1,
    end: 0 }] }), /bad character timing/);
});

test('output feeds viseme-keys.mjs', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ac-'));
  const input = path.join(dir, 'al.json');
  const output = path.join(dir, 'cues.json');
  fs.writeFileSync(input, JSON.stringify({ characters: chars('مرحبا') }));
  assert.match(run(['--in', input, '--out', output]), /wrote/);
  const cues = loadCues(fs.readFileSync(output, 'utf8'));
  const o = parseArgs(['--cues', output, '--fps', '24', '--dry-run']);
  const events = plan(cues, o);
  assert.ok(events.length >= 8);
  assert.throws(() => run([]), /--in is required/);
  assert.throws(() => run(['--in', input, '--gap', '-1']), /--gap/);
});
