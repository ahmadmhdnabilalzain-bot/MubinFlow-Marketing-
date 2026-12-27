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
/** One order file, the seats scripted; `rework` says how the maker
 * behaves: 'throws', 'changes nothing', or else works. */
function world() {
  let back = false, reviews = 0, page = 1, how;
  let calls = 0;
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
      rework: async () => {
        if (back) calls += 1;
        if (back && how === 'throws') throw new Error('the maker broke');
        if (!back || how !== 'changes nothing') page += 1;
      },
      save: async () => fs.writeFileSync(file,
        JSON.stringify({ ...read(), talks })) });
    fs.writeFileSync(file, JSON.stringify({ ...read(), talks,
      approvals: r.records.filter((x) => x.kind === 'held') }));
    return r;
  };
  const release = async (row) => {
    back = true;
    await releaseRow(file, 'J1', { matter: row.matter,
      words: 'Cut the second act.', by: 'account-manager' });
  };
  return { go, read, release, made: () => page,
    rework: (v) => { how = v; },
    calls: () => calls };
}

test('a held "stands", a person answers, the maker reworks once',
  async () => {
    const w = world();
    assert.equal((await w.go()).status, 'held');
    const [row] = w.read().approvals;
    assert.match(row.why, /not lifted/);
    await w.release(row);
    const made = w.made();
    assert.equal((await w.go()).status, 'signed-off');
    assert.equal(w.made(), made + 1);
    assert.deepEqual(w.read().approvals, []);
  });

for (const fails of ['throws', 'changes nothing']) {
  test(`a released maker that ${fails} never signs the piece off`,
    async () => {
      const w = world();
      assert.equal((await w.go()).status, 'held');
      const [row] = w.read().approvals;
      await w.release(row);
      w.rework(fails);
      const first = await w.go().catch(() => ({ status: 'held' }));
      assert.notEqual(first.status, 'signed-off');
      assert.notEqual((await w.go().catch(() => ({ status: 'held' })))
        .status, 'signed-off');
    });
}


test('a maker that threw once is asked again after the go-on',
  async (t) => {
    t.mock.timers.enable({ apis: ['Date'],
      now: Date.parse('2026-12-01T06:00:00Z') });
    const w = world();
    await w.go();
    await w.release(w.read().approvals[0]);
    w.rework('throws');
    await w.go().catch(() => {});
    w.rework(undefined);
    assert.equal((await w.go()).status, 'held');
    await w.release(w.read().approvals[0]);
    const [asked, made] = [w.calls(), w.made()];
    // a thrown make waits ten minutes, go-on or not
    t.mock.timers.setTime(Date.parse('2026-12-01T06:11:00Z'));
    assert.equal((await w.go()).status, 'signed-off');
    assert.equal(w.calls(), asked + 1, 'the maker is asked again');
    assert.equal(w.made(), made + 1);
    assert.deepEqual(w.read().approvals, []);
  });
