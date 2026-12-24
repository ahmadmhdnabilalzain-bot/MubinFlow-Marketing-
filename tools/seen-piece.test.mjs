// A viewing answer is refused when the piece never reached the model,
// or when its length or format is not the piece's (line audit, unit 7).
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { describeVideo } from './lib/motion-gemini.mjs';
import { unseenReasons } from './lib/seen-piece.mjs';
import { checkAnswers } from './viewed-answers.mjs';

const video = { kind: 'video', durationS: 70.5 };

test('input about the size of the prompt is refused', () => {
  const why = unseenReasons({ tokensIn: 212, piece: video });
  assert.match(why.join(), /never reached/);
});

test('a long prompt alone is refused too', () => {
  const why = unseenReasons({ tokensIn: 2000, promptChars: 8000,
    piece: video });
  assert.match(why.join(), /never reached/);
});

test('a watched film and a looked-at still pass', () => {
  assert.deepEqual(unseenReasons({ tokensIn: 6800, piece: video,
    said: { durationS: 71 } }), []);
  assert.deepEqual(unseenReasons({ tokensIn: 463,
    piece: { kind: 'still' } }), []);
});

test('a length or format that is not the piece is refused', () => {
  assert.match(unseenReasons({ tokensIn: 6800, piece: video,
    said: { durationS: 28 } }).join(), /says 28 s/);
  assert.match(unseenReasons({ tokensIn: 900, piece: { kind: 'still' },
    said: { film: true } }).join(), /still/);
});

const FIVE = ['De9X1CASS54', 'Df0U_JQP8Y3', 'DgmUI1WuiJb',
  'Dgp72aOIfj6', 'DgvR-9PtB-6'];

test('the saved records: only the five unseen are refused, all marked',
  () => {
    const { read, refused } = checkAnswers('docs/benchmarks/raw');
    assert.equal(read, fs.globSync('docs/benchmarks/raw/*/gemini/*.md')
      .length);
    assert.deepEqual(refused.map((r) => r.id).sort(), FIVE);
    assert.deepEqual(refused.filter((r) => !r.marked), []);
  });

test('the viewer path stores no note for a film never received',
  async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'unseen-'));
    const film = path.join(root, 'a.mp4');
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i',
      'testsrc=d=6:s=64x64:r=30', '-pix_fmt', 'yuv420p', film]);
    const askFn = async () => ({ model: 'm', tokensIn: 212,
      answer: { timeline: [], sections: {} } });
    await assert.rejects(describeVideo(film, { usage: {}, date: 'd',
      root, askFn, withVoice: false }), /never reached/);
    assert.deepEqual(fs.readdirSync(root), ['a.mp4']);
  });
