// The web app's loader passes its caller's context on; a caller that
// names no service is still refused.
import assert from 'node:assert/strict';
import test from 'node:test';
import { fileProblems } from './lib/door-scan.mjs';

const found = (name, text) => fileProblems(name, text)
  .filter((p) => /without a service/.test(p));
const passes = 'const m = await load(); return m.withUsage(ctx, fn);';

test('the loader itself is not a call site', () => {
  assert.deepEqual(found('apps/web/src/server/usage-context.ts', passes), []);
});

test('a caller of it with no service is refused', () => {
  const caller = 'return withUsage({ job, step: "x", role: "y" }, f);';
  assert.equal(found('apps/web/src/server/x.ts', caller).length, 1);
});
