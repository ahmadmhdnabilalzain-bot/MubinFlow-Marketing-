// The helpers of the shader beat check (tools/shaders-beat.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  firstRun, hasPicture, laidOut, verdictName,
} from './lib/shaders-beat.mjs';
import { captureOf, parseArgs } from './shaders-beat.mjs';

test('arguments: a look or a technique is needed, nothing unknown', () => {
  assert.deepEqual(parseArgs(['--said', 'what I made',
    '--look', 'a-b-001']),
    { round: 1, look: 'a-b-001', said: 'what I made' });
  assert.equal(parseArgs(['--said', 'what I made',
    '--tech', 'fluid', '--round', '3']).round, 3);
  assert.throws(() => parseArgs([]), /--look or --tech/);
  assert.throws(() => parseArgs(['--look', 'x', '--bogus']), /unknown/);
});

test('a frame is laid out only with dark panels on both sides', () => {
  assert.equal(laidOut([20, 22, 24, 20], [18, 18, 20, 21]), true);
  assert.equal(laidOut([20, 22, 24, 20], [128, 128, 128, 128]), false);
  assert.equal(laidOut([200, 22, 24, 20], [18, 18, 20, 21]), false);
});

test('a stage with a flat or empty spread is not a picture', () => {
  assert.equal(hasPicture(0.001), false);
  assert.equal(hasPicture(0.2), true);
});

test('the first run of three good seconds is found, or none', () => {
  assert.equal(firstRun([false, true, true, false, true, true, true], 3),
    4);
  assert.equal(firstRun([true, true, false, true, true], 3), -1);
  assert.equal(firstRun([], 3), -1);
});

test('a verdict file is named by look and round', () => {
  assert.equal(verdictName('lagoon-fluid-005', 2),
    'lagoon-fluid-005-r2.json');
});

test('the capture folder of a catalogue url is found, or it throws', () => {
  assert.match(captureOf('https://horizonx.so/shaders/abalone-nacre-shell'),
    /^lab\/w-hx-d\d?\/shots\/shaders\/abalone-nacre-shell$/);
  assert.throws(() => captureOf('https://horizonx.so/shaders/nope'),
    /no capture/);
});
