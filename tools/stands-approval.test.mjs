// An approval over a "stands" one seat was silent on: a person's answer
// sends the piece to its maker once, and it is signed off with no row.
import assert from 'node:assert/strict';
import test from 'node:test';
import './lib/ts-load.mjs';
import { loadApprovals } from './lib/approvals.mjs';
import { approve } from './lib/approval-run.mjs';
import { agentsOf } from './lib/approval-gate.mjs';
import { lifting } from './lib/had-testkit.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const matrix = loadApprovals(root);
const A = 'website-design';
const base = { artifact: A, matrix, agents: agentsOf(root),
  order: 'J1' };
test('a held "stands", a person answers, the maker reworks once',
  async () => {
  let back = false, reviews = 0, page = 1;
  const ask = async (i) => {
    if (i.kind === 'lift') {
      const m = lifting(i.task, 'mood');
      const first = i.task.startsWith('Below is a review you wrote');
      return JSON.parse(first || back ? m : '{}');
    }
    if (i.kind === 'review') {
      if (back) return { verdict: 'approve', reasons: ['holds'] };
      if (i.closing) return { verdict: 'return', reasons: ['still thin'] };
      reviews += 1;
      return { verdict: reviews > 3 ? 'approve' : 'return',
        reasons: ['thin'] };
    }
    if (i.kind === 'rule') return { stands: true, words: 'It stands.' };
    if (i.kind === 'have') return { confirmed: true, words: 'I have it.' };
    return { words: 'Mended.', confirmed: true, settled: true };
  };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ap-'));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, '{"jobNumber":"J1"}');
  let talks = [];
  const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  const go = async () => {
    const r = await approve({ ...base, heldAt: { file }, ask,
      talks: (talks = read().talks ?? []), work: () => page,
      rework: async () => { page += 1; },
      save: async () => fs.writeFileSync(file,
        JSON.stringify({ ...read(), talks })) });
    fs.writeFileSync(file, JSON.stringify({ ...read(), talks,
      approvals: r.records.filter((x) => x.kind === 'held') }));
    return r;
  };
  assert.equal((await go()).status, 'held');
  const [row] = read().approvals;
  assert.match(row.why, /not lifted/);
  back = true;
  await releaseRow(file, 'J1', { matter: row.matter,
    words: 'Cut the second act.', by: 'account-manager' });
  const made = page;
  assert.equal((await go()).status, 'signed-off');
  assert.equal(page, made + 1);
  assert.deepEqual(read().approvals, []);
});
