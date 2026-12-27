// A run that dies inside the write of a shown picture leaves no half of it:
// preview.png and best.png are whole or not there, and the next run buys
// nothing and judges whole bytes. The paid take itself was filed whole
// before the paid record was let go (paid-pictures.mjs).
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { count, run, tmp } from './lib/preview-kill-kit.mjs';
import { PNG } from './lib/preview-testkit.mjs';

/** Loaded into a run: the first write of `TEAR` stops halfway and dies. */
const TEARING = `import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
const name = process.env.TEAR;
for (const call of ['writeFileSync', 'copyFileSync']) {
  const real = fs[call];
  fs[call] = (...a) => {
    const to = String(call === 'copyFileSync' ? a[1] : a[0]);
    if (!to.includes(name)) return real(...a);
    const whole = call === 'copyFileSync' ? fs.readFileSync(a[0]) : a[1];
    fs.writeSync(fs.openSync(to, 'w'), whole.subarray(0, 8));
    process.exit(9);
  };
}
syncBuiltinESMExports();
`;

const torn = (dir, name) => fs.readdirSync(dir, { recursive: true })
  .map(String).filter((f) => path.basename(f) === name)
  .filter((f) => !fs.readFileSync(path.join(dir, f)).equals(PNG));

for (const [kind, name] of [['card', 'preview.png'],
  ['concept', 'preview.png'], ['concept', 'best.png']]) {
  test(`${kind}: killed inside the write of ${name}`, async () => {
    const dir = tmp();
    const hook = path.join(tmp(), 'tear.mjs');
    fs.writeFileSync(hook, TEARING);
    const story = name === 'best.png' ? 'refused' : 'pass';
    const before = process.env.NODE_OPTIONS;
    process.env.NODE_OPTIONS = `${before ?? ''} --import ${hook}`;
    process.env.TEAR = name;
    const first = await run(kind, dir, story);
    process.env.NODE_OPTIONS = before ?? '';
    delete process.env.TEAR;
    assert.equal(first.status, 9, first.err);
    assert.deepEqual(torn(dir, name), [], 'no half picture is left');
    const bought = count(dir).image;
    assert.equal((await run(kind, dir, story)).status, 0);
    assert.deepEqual(torn(dir, name), []);
    assert.ok(count(dir).image <= Math.max(bought, story === 'pass' ? 1 : 2),
      JSON.stringify(count(dir)));
  });
}
