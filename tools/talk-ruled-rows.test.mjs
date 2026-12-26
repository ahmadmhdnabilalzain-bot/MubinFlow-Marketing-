// A ruled talk one side never confirms holds the concept bar, the comment
// reading and the four pair beats, and no row is filed from its verdicts.
// The real roads run; the seats are stand-ins, so nothing is paid.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { run as barRun } from './talk-probes/concept-bar.mjs';
import { fileBeat } from './templates-beat.mjs';
import { readComment } from './lib/comment-reading.mjs';
import { rowAfter, verdictProblems } from './lib/interface-beat.mjs';
import { held2 } from './lib/logo-rows.mjs';
import { agentSeat } from './lib/talk-seats.mjs';
import { makerWords } from './talk-probes/version-kit.mjs';
import { had, ruled, jobTalks } from './lib/had-testkit.mjs';

const REFUSES = JSON.stringify({ confirmed: false, words: 'Which line?' });
const haveOf = (silent, who) => (who === silent ? REFUSES
  : had('I have it.'));
const capped = (fn) => {
  let calls = 0;
  return async (...args) => {
    calls += 1;
    if (calls > 60) throw new Error('the calls never end');
    return fn(...args);
  };
};

for (const silent of ['creative-director', 'copywriter']) {
  test(`concept bar, ${silent} never confirms: held`, async () => {
    // two sides have the ruling: the writer's own prompt tells them apart
    const writer = (await agentSeat('copywriter')).system;
    let asked = 0;
    const over = ({ system, task }) => {
      if (!task.includes('"confirmed"')) return null;
      asked += 1;
      if (asked > 20) throw new Error('the calls never end');
      return (system === writer) === (silent === 'copywriter')
        ? REFUSES : null;
    };
    await assert.rejects(barRun({ lifts: false, stands: true, over }),
      { name: 'TalkHeld' });
  });
}

for (const silent of ['copywriter', 'account-manager']) {
  test(`comment reading, ${silent} never confirms: held`, async () => {
    const READING = JSON.stringify({ changes_piece: true,
      about_piece: ['make the photo bigger'] });
    const ask = capped(async (q) => {
      if (q.system.includes('Confirm or not')) {
        return { text: JSON.stringify({ settled: false,
          words: 'Which photo?' }) };
      }
      if (q.system.includes('you have this ruling')) {
        return { text: haveOf(silent, q.role) };
      }
      return { text: q.system.includes('Rule on')
        ? ruled('Keep it as read.', true) : READING };
    });
    await assert.rejects(readComment({ ask, model: 'm', service: 'social',
      comment: 'bigger photo',
      keep: { talks: jobTalks(), id: 'c/a1/reading' } }),
    /the reading is held/);
  });
}

const lost = (round) => ({ template: 't', round, outcome: 'lose',
  rival: { slug: 'r' }, reasons: { verdict: ['weak type'] } });

for (const silent of ['web-developer', 'creative-director']) {
  test(`templates beat, ${silent} never confirms: the command fails`,
    async (t) => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'beat-'));
      const file = path.join(dir, 'v.json');
      // the beat's held row goes to its job folder under this root
      const root = process.env.MF_JOBS_ROOT;
      process.env.MF_JOBS_ROOT = dir;
      t.after(() => (root === undefined ? delete process.env.MF_JOBS_ROOT
        : (process.env.MF_JOBS_ROOT = root)));
      const say = capped(async (who, c) => {
        if (c.task.includes('"stands"')) return ruled('It stands.', true);
        if (c.task.includes('"confirmed"')) return haveOf(silent, who);
        return makerWords(c.task);
      });
      const was = process.exitCode;
      try {
        for (let n = 1; n <= 4; n += 1) await fileBeat(file, lost(n), say);
        assert.equal(process.exitCode, 1);
      } finally {
        process.exitCode = was;
        fs.rmSync(dir, { recursive: true, force: true });
      }
    });
}

test('no row is filed from a verdict whose ruled talk is open', () => {
  const talks = [{ ruler: 'managing-director', state: 'answered',
    stands: true }];
  const at = '2099-01-01T00:00:00Z';
  const wins = [1, 2].map(() => ({ outcome: 'win', at }));
  assert.equal(held2({ rounds: wins }), true);
  assert.equal(held2({ rounds: wins, talks }), false);
  const v = { outcome: 'ours', date: at, talks, rounds:
    [1, 2].map(() => ({ ours: 8, rival: 7, oursLacks: [], reason: 'r' })) };
  const row = rowAfter({ gap: { unit: 'u' } }, { id: 'p', files: ['f'] }, v);
  assert.ok(row.gap, 'the row stays a gap');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rows-'));
  fs.writeFileSync(path.join(dir, 'v.json'), JSON.stringify(v));
  assert.match(verdictProblems(dir, 'v.json').join(), /ruled talk/);
  fs.rmSync(dir, { recursive: true, force: true });
});
