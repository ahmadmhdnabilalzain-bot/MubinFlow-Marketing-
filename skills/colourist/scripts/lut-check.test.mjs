import test from 'node:test';
import assert from 'node:assert/strict';
import { checkCube, greyAxis, parseCube } from './lut-check.mjs';

const identity = (n) => {
  const rows = [];
  for (let b = 0; b < n; b++) for (let g = 0; g < n; g++) {
    for (let r = 0; r < n; r++) {
      rows.push([r, g, b].map((x) => (x / (n - 1)).toFixed(6)).join(' '));
    }
  }
  return `LUT_3D_SIZE ${n}\n${rows.join('\n')}\n`;
};

test('an identity 3D cube passes and sits on the grey line', () => {
  const r = checkCube(identity(5), { expectNeutral: true });
  assert.equal(r.ok, true);
  assert.equal(r.size, 5);
  assert.ok(r.greyDeviation < 1e-6);
});

test('grey axis picks the diagonal entries', () => {
  const c = parseCube(identity(3));
  const g = greyAxis(c.rows, 3);
  assert.deepEqual(g.map((x) => x[0]), [0, 0.5, 1]);
});

test('edge: short, non-finite, out of range and tinted cubes fail', () => {
  const short = identity(4).split('\n').slice(0, -3).join('\n');
  const s = checkCube(short);
  assert.equal(s.ok, false);
  assert.match(s.issues[0], /expected 64 rows/);
  const nan = checkCube(identity(2).replace('1.000000 1.000000 1.000000',
    'nan 1 1'));
  assert.ok(nan.issues.some((x) => x.includes('non-finite')));
  const hot = checkCube(identity(2).replace('1.000000 1.000000 1.000000',
    '1.4 1 1'));
  assert.ok(hot.issues.some((x) => x.includes('outside 0 to 1')));
  const tint = identity(3).split('\n').map((l) =>
    (l === '0.500000 0.500000 0.500000' ? '0.6 0.6 0.6' : l)).join('\n');
  assert.equal(checkCube(tint, { expectNeutral: true }).ok, false);
  assert.equal(checkCube('# empty').ok, false);
});
