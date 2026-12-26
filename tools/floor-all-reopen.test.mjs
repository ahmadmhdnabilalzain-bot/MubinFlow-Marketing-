// A held talk of a floor-all verdict is released by the real command, and
// nothing is filed where the release cannot be carried through. The talk
// and the verdict file are written by floor-all's own code.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { register } from 'tsx/esm/api';
import { fileVerdict } from './floor-all.mjs';
import { STAND_IN } from './lib/floor-release-testkit.mjs';
import { withOrderFile } from './lib/sector-bar-door.mjs';
import { judgeSeats, talkShelf } from './lib/talk-shelf.mjs';

register();
const root = path.resolve(import.meta.dirname, '..');
const sample = JSON.parse(fs.readFileSync(path.join(root,
  'lab/w-floor-all/verdict-card-en-390.json'), 'utf8'));

async function ruled(t) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'floor-all-'));
  const keep = { ...process.env };
  t.after(() => {
    process.env = keep;
    fs.rmSync(tmp, { recursive: true, force: true });
  });
  fs.writeFileSync(path.join(tmp, 'claude'), STAND_IN, { mode: 0o755 });
  Object.assign(process.env, { PATH: `${tmp}:${process.env.PATH}`,
    SEEN: path.join(tmp, 'seen'), TAKES: path.join(tmp, 'takes'),
    MF_JOBS_ROOT: path.join(tmp, 'jobs') });
  delete process.env.MF_ORDER_FILE;
  const order = path.join(tmp, 'order.json');
  fs.writeFileSync(order, JSON.stringify({ business: 'Test Desk',
    sector: 'software' }));
  const m = await import('../packages/marketing/src/marketing/index.ts');
  const deps = { talks: talkShelf(tmp), seats: judgeSeats({ job: 'INT-a' }) };
  let talk;
  for (let n = 1; n <= 4 && talk?.stands !== false; n += 1) {
    talk = await withOrderFile(order, () => m.marketingFloorTalk(deps, {
      id: 'visual:card', maker: 'graphic-designer', open: 'type 3 under 7',
      words: 'The type is weak.', made: `I set it again, ${n}.`,
      version: 'v1', at: `2026-01-0${n}T00:00:00.000Z` }));
  }
  assert.equal(talk.stands, false);
  const out = path.join(tmp, 'v.json');
  fileVerdict({ out, job: 'INT-a', kind: 'card', subject: 'card' },
    { ...sample, talk }, order);
  process.exitCode = 0;
  fs.writeFileSync(path.join(tmp, 'takes'), '');
  const release = (file) => promisify(execFile)('node', [path.join(root,
    'tools/talk-reopen.mjs'), file, '--words', 'Show it once more.'],
  { cwd: root });
  const kept = () => fs.readdirSync(tmp).filter((f) => f.startsWith('talk-'))
    .map((f) => fs.readFileSync(path.join(tmp, f), 'utf8')).join('');
  // held: the maker would not take the ruling
  const filed = JSON.parse(fs.readFileSync(out, 'utf8'));
  return { tmp, out, order, release, kept, filed };
}

async function held(t) {
  const s = await ruled(t);
  fs.rmSync(path.join(s.tmp, 'takes'));
  const shelf = talkShelf(s.tmp);
  const m = await import('../packages/engine/src/marketing/index.ts');
  await withOrderFile(s.order, async () => shelf.put(await m
    .marketingTalkTake(shelf.get('visual:card'),
      judgeSeats({ job: 'INT-a' }), new Date().toISOString(), shelf.put)));
  fs.writeFileSync(path.join(s.tmp, 'takes'), '');
  return s;
}

test('a held floor-all talk is released by the real command', async (t) => {
  const s = await held(t);
  const contract = await import('../packages/contract/src/index.ts');
  assert.equal(s.filed.jobNumber, 'INT-a');
  assert.equal(s.filed.orderFile, s.order);
  assert.ok(contract.MarketingVisualVerdict.safeParse(s.filed).success);
  const run = await s.release(s.out);
  assert.match(run.stdout, /reopened/);
  const last = JSON.parse(fs.readFileSync(path.join(s.tmp, 'seen'), 'utf8')
    .trim().split('\n').at(-1));
  assert.match(last, /work on it once more[^]*Show it once more\./);
});

test('nothing is filed where the release cannot be made', async (t) => {
  const s = await held(t);
  const before = s.kept();
  const sectorless = path.join(s.tmp, 'none.json');
  fs.writeFileSync(sectorless, JSON.stringify({ business: 'Test Desk' }));
  for (const [name, change, why] of [
    ['job', { jobNumber: undefined }, /names no job/],
    ['order', { orderFile: undefined }, /names no order file/],
    ['sector', { orderFile: sectorless }, /names no sector/]]) {
    const file = path.join(s.tmp, `${name}.json`);
    fs.writeFileSync(file, JSON.stringify({ ...s.filed, ...change }));
    await assert.rejects(s.release(file), why);
    assert.equal(s.kept(), before, name);
  }
});
