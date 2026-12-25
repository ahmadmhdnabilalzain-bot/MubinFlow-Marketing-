// Every floor judging carries the maker's own sentence: it is the maker's
// answer in its talk with the creative director, and none is written for
// it. No tool runs without it.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseArgs as all } from './floor-all.mjs';
import { parseArgs as gate } from './floor-gate.mjs';
import { parseArgs as mockup } from './mockup-beat.mjs';
import { parseArgs as effects } from './effects-beat.mjs';
import { parseArgs as imagery } from './effects-imagery-judge.mjs';
import { parseArgs as scenes } from './scenes-judge.mjs';
import { parseArgs as cursors } from './cursors-beat.mjs';
import { parseArgs as shaders } from './shaders-beat.mjs';

const floor = ['--kind', 'page', '--job', 'j', '--subject', 's', '--out',
  'o', '--sector', 'software'];
const CASES = [['floor-all', all, [...floor, '--ours', 'a.png']],
  ['floor-gate', gate, floor], ['mockup-beat', mockup,
    ['--id', 'a', '--page', 'b']], ['effects-beat', effects, []],
  ['effects-imagery-judge', imagery, []], ['scenes-judge', scenes,
    ['--id', 'a']], ['cursors-beat', cursors, []],
  ['shaders-beat', shaders, ['--look', 'a']]];

for (const [name, parse, argv] of CASES) {
  test(`${name} refuses a run without the maker's sentence`, () => {
    assert.throws(() => parse(argv), /--said is required/);
    assert.throws(() => parse([...argv, '--said', ' ']), /--said/);
  });
}
