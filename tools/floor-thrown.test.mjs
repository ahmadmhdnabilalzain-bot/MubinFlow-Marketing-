// A floor judging that stops on a thrown call has one row, on its order
// else on the list of all jobs, and the next judgement that ends closes it.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { floorRow } from './lib/floor-row.mjs';
import { openRows } from './lib/held-rows.mjs';
import { main } from './floor-gate.mjs';

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'floor-thrown-'));
function world(ordered) {
  const root = temp();
  process.env.MF_JOBS_ROOT = root;
  const file = path.join(root, 'INT-x', 'order.json');
  if (ordered) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, '{"jobNumber":"INT-x"}');
  }
  const rows = () => (ordered ? openRows(file, 'INT-x')
    : JSON.parse(fs.existsSync(path.join(root, 'held.json'))
      ? fs.readFileSync(path.join(root, 'held.json'), 'utf8') : '[]'));
  return { root, rows };
}
const argv = ['--kind', 'page', '--job', 'INT-x', '--subject', 'home',
  '--sector', 'all',
  '--ours-url', 'http://127.0.0.1:9', '--out', path.join(temp(), 'v.json')];
const down = { ensure: async () => {
  throw new Error('the seat is down');
} };

for (const [name, ordered] of [['an order', true], ['no order', false]]) {
  test(`the floor command: a thrown call has one row, ${name}`,
    async () => {
      const w = world(ordered);
      await assert.rejects(main(argv, down), /seat is down/);
      await assert.rejects(main(argv, down), /seat is down/);
      const rows = w.rows();
      assert.equal(rows.length, 1, JSON.stringify(rows));
      assert.equal(rows[0].matter, 'floor-judge/INT-x/page/home');
      for (const part of ['the seat is down', 'cd ', 'given up: ']) {
        assert.ok(rows[0].why.includes(part), rows[0].why);
      }
      // the next judgement that ends takes it away
      await floorRow({ job: 'INT-x', kind: 'page', subject: 'home' },
        async () => 'judged');
      assert.deepEqual(w.rows(), []);
    });
}
