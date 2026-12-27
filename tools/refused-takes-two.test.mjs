// Two runs of one go-on at once buy exactly one take.
import './lib/ts-load.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { again, held, run, sends } from './lib/refused-kill-testkit.mjs';

test('two runs of one go-on at once: exactly one take', async () => {
  const base = await held();
  const keep = `${base}-held`;
  fs.cpSync(base, keep, { recursive: true });
  for (let round = 0; round < 5; round += 1) {
    again(keep, base);
    await Promise.all([run(base, 'press', 0, { PAUSE: '8' }),
      run(base, 'press', 0, { PAUSE: '8' })]);
    await run(base, 'make');
    assert.equal(sends(base), 3, `round ${round}`);
  }
});
