// Two processes filing rows on one order at once lose none (LEDGER 5dp):
// every change of the rows is read and written in one turn of the lock.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const lib = new URL('./lib/held-file.mjs', import.meta.url).href;
const SCRIPT = `
const { fileHeld, fileHeldIn } = await import('${lib}');
const [dir, who] = process.argv.slice(1);
const seat = { a: 'copywriter', b: 'graphic-designer' }[who];
for (let n = 0; n < 20; n += 1) {
  const row = { order: 'J-1', matter: who + '-' + n, seat,
    why: 'held' };
  fileHeld(dir + '/order.json', row);
  fileHeldIn(dir + '/sub', row);
}
`;

test('two processes file 40 rows: all 40 are kept, in both lists',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'two-'));
    fs.writeFileSync(path.join(dir, 'order.json'), '{"jobNumber":"J-1"}');
    const run = (who) => new Promise((done, fail) => {
      const p = spawn(process.execPath,
        ['--input-type=module', '-e', SCRIPT, dir, who], { stdio: 'pipe' });
      let err = '';
      p.stderr.on('data', (d) => { err += d; });
      p.on('close', (code) => (code ? fail(new Error(err)) : done()));
    });
    await Promise.all([run('a'), run('b')]);
    const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, f)));
    assert.equal(read('order.json').approvals.length, 40);
    assert.equal(read('sub/held.json').length, 40);
  });
