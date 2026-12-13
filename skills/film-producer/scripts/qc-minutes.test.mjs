import { test } from 'node:test';
import assert from 'node:assert/strict';
import { qcMinutes } from './qc-minutes.mjs';

test('package fixed check replaces the single one inside it', () => {
  const files = [
    ...Array.from({ length: 4 }, () => ({ runtime: 0.25 })),
    { runtime: 0.5, package: 'cinema' },
    { runtime: 0.5, package: 'cinema' },
  ];
  const r = qcMinutes({ files, singleFixed: 10,
    packageFixed: { cinema: 60 } });
  assert.equal(r.singles, 4);
  assert.equal(r.packages, 1);
  assert.equal(r.fixed, 100);
  assert.equal(r.total, 102);
});

test('edge: no packages, two passes, no files', () => {
  const one = qcMinutes({ files: [{ runtime: 1 }], singleFixed: 10,
    packageFixed: {}, passes: 2 });
  assert.equal(one.total, 12);
  assert.equal(qcMinutes({ files: [], singleFixed: 10,
    packageFixed: {} }).total, 0);
});
