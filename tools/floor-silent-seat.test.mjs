// A floor "stands" with one of the two seats silent: the clock asks again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { holdRuled } from './lib/floor-hold.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { openRows } from './lib/held-rows.mjs';
import { talkShelf } from './lib/talk-shelf.mjs';

const at = '2026-12-01T06:00:00.000Z';
const turn = (by, kind, text) => ({ by, kind, text, at });
const talk = { id: 'f1', client: 'c', channel: 'floor-judge',
  asker: 'creative-director', to: 'web-developer', state: 'confirmed',
  ruler: 'managing-director', stands: true, question: 'Still crowded.',
  answer: 'Keep it.', turns: [turn('creative-director', 'question',
    'Still crowded.'), turn('managing-director', 'ruling', 'Keep it.')] };

test('ten days of a silent seat: one row, asked by the clock, held',
  async (t) => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'silent-'));
    const was = process.env.MF_JOBS_ROOT;
    process.env.MF_JOBS_ROOT = root;
    t.after(() => {
      if (was === undefined) delete process.env.MF_JOBS_ROOT;
      else process.env.MF_JOBS_ROOT = was;
      fs.rmSync(root, { recursive: true, force: true });
    });
    t.mock.timers.enable({ apis: ['Date'], now: Date.parse(at) });
    const order = path.join(root, 'INT-x', 'order.json');
    const dir = path.join(root, 'INT-x', 'verdicts');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(order, '{"jobNumber":"INT-x"}');
    const out = path.join(dir, 'v.json');
    fs.writeFileSync(out, JSON.stringify({ jobNumber: 'INT-x',
      orderFile: order, talk }));
    talkShelf(dir).put(talk);
    let asked = 0;
    const seats = { lift: async () => { asked += 1;
      return { waiting: true }; } };
    const a = { out, job: 'INT-x', kind: 'page', subject: 'home' };
    await holdRuled(a, talk, seats);
    const rows = () => openRows(order, 'INT-x')
      .filter((r) => r.kind === 'held');
    for (let day = 1; day <= 10; day++) {
      t.mock.timers.tick(86_400_000);
      for (const r of rows()) {
        await releaseRow(order, 'INT-x', { matter: r.matter, words: '',
          by: 'clock', clock: true }, seats);
      }
    }
    const now = talkShelf(dir).get('f1');
    assert.equal(rows().length, 1);
    assert.equal(now.lifted, false);
    assert.equal(asked, 11, 'the clock asks the silent seat each time');
  });
