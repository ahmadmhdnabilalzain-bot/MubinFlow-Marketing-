// The page runtime carries only what the page places (follow-ups 6,
// item 9): the client's Arabic and English lines are cut to the groups
// the bundled blocks read, so a text-preset page does not carry the
// order rounds, zip, hosting and other lines it never shows.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assemble, RUNTIME } from './lib/web-assemble.mjs';
import { BLOCKS, page, PICTURE } from './live/web-adapters/markup-page.mjs';

const runtimeOf = async (blocks) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mf-size-'));
  const r = await assemble(page(blocks), { dir, files: [PICTURE] });
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  return fs.readFileSync(path.join(dir, RUNTIME), 'utf8');
};
const ROUNDS = 'Two rounds of changes are included.';

test('a text-preset page does not carry lines of blocks it lacks',
  async () => {
    const one = BLOCKS.filter((b) => b.includes('data-mf-block="'
      + 'text-preset"')).slice(0, 1);
    assert.equal(one.length, 1);
    const js = await runtimeOf(one);
    assert.ok(!js.includes(ROUNDS), 'order lines are in the runtime');
    assert.ok(js.length < 60000, `runtime is ${js.length} bytes`);
  });

test('the all-markup page keeps the lines its blocks read', async () => {
  const js = await runtimeOf(BLOCKS);
  assert.ok(!js.includes(ROUNDS), 'order lines are in the runtime');
  // one line of each group these blocks read: size alone proves nothing
  for (const said of ['Maximum length', 'Dots loader', 'Previous page']) {
    assert.ok(js.includes(said), `its own line is gone: ${said}`);
  }
});
