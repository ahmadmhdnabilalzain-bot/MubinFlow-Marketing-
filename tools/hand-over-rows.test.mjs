// The hand-over clock's rows (LEDGER 5ef): one a held talk, said once,
// gone with the talk, filed again after a kill, safe between two processes.
import 'tsx';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { followRows } from './lib/hand-over-heard.mjs';
import { held } from './lib/talk-ruling.mjs';

const lost = { by: 'copywriter', kind: 'event',
  text: 'A try at the ruled work begins.', at: '2026-12-01T00:01:00Z' };
const talk = (n, more = {}) => ({ id: `hand-over/doc-${n}@1>reader`,
  channel: 'hand-over', to: 'copywriter', asker: 'arabic-editor',
  ruler: 'managing-director', state: 'confirmed', stands: false,
  question: 'Usable?', turns: [{ by: 'managing-director', kind: 'ruling',
    text: 'No.', at: '2026-12-01T00:00:00Z' }, lost, lost], ...more });

test('one row a held talk, unchanged by later looks, gone when closed',
  () => {
    const order = { talks: [talk(1)] };
    assert.ok(held(order.talks[0]), 'the planted talk is held');
    followRows(order, 'J-1');
    assert.equal(order.approvals?.length, 1);
    const first = structuredClone(order.approvals);
    followRows(order, 'J-1');
    followRows(order, 'J-1');
    assert.deepEqual(order.approvals, first);
    // a kill after the talk was saved and before its row: filed again
    delete order.approvals;
    followRows(order, 'J-1');
    assert.equal(order.approvals.length, 1);
    order.talks = [talk(1, { acted: true })];
    followRows(order, 'J-1');
    assert.deepEqual(order.approvals, []);
  });

const lib = new URL('./lib/', import.meta.url).href;
const SCRIPT = `
await import('tsx');
const { followRows } = await import('${lib}hand-over-heard.mjs');
const { withFile } = await import('${lib}file-lock.mjs');
const fs = await import('node:fs');
const [file] = process.argv.slice(1);
for (let n = 0; n < 10; n += 1) {
  withFile(file, () => {
    const order = JSON.parse(fs.readFileSync(file, 'utf8'));
    followRows(order, 'J-1');
    fs.writeFileSync(file, JSON.stringify(order));
  });
}
`;

test('two processes on one order: one row a talk', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hor-'));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ talks: [talk(1), talk(2)] }));
  const run = () => new Promise((done, fail) => {
    const p = spawn(process.execPath,
      ['--input-type=module', '-e', SCRIPT, file], { stdio: 'pipe' });
    let err = '';
    p.stderr.on('data', (d) => { err += d; });
    p.on('close', (code) => (code ? fail(new Error(err)) : done()));
  });
  await Promise.all([run(), run()]);
  const { approvals } = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.deepEqual(approvals.map((r) => r.matter).sort(),
    [talk(1).id, talk(2).id]);
});
