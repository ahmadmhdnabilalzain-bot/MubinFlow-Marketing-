// A draft mended on a ruling is read, never written again, where the
// reader is silent or the run stops (rule-read).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { mendRound } from './lib/rule-reader.mjs';
import { ruled, had } from './lib/had-testkit.mjs';

const SECTIONS = [{ id: 's/rules', sha: 'x', listed: ['a.md'],
  files: [{ path: 'a.md', sha: 'y', lines: 1, text: 'Rule A.' }] }];
const fault = { file: 'a.md', line: 1, words: 'marked live', why: 'a mark',
  fix: 'drop it' };
const opus = (j) => ({ text: JSON.stringify(j), model: 'claude-opus-5-6' });

// no: how many noes the reader gives the ruled draft before it is silent
for (const noes of [0, 1]) {
  for (const mode of ['silent', 'killed']) {
    test(`rule read: ${mode} reader after ${noes} no`, async (t) => {
      t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2027, 0, 1) });
      const kept = fs.mkdtempSync(path.join(os.tmpdir(), 'zr-'));
      const seen = { ruled: [], checks: 0, snap: null };
      let quiet = false;
      const ask = async (r) => {
        if (r.system.startsWith('Rule read.')) {
          const own = r.task.split('--- your')[0];
          // the writer cannot clear it until it is ruled
          return opus({ findings: own.includes('marked live') ? [fault]
            : [], notes: [], setAside: null });
        }
        if (r.task.startsWith('Confirm or not')) {
          seen.checks += 1;
          if (seen.checks <= noes) {
            return opus({ settled: false, words: 'Not yet.' });
          }
          if (!quiet) return opus({ settled: true, words: 'Gone.' });
          if (mode === 'silent') return { text: '', model: 'x' };
          seen.snap = snapshot();
          throw new Error('process killed');
        }
        if (r.task.includes('"settled"')) {
          return opus({ settled: false, words: 'Still there.' });
        }
        if (/ruling/i.test(r.system + r.task)
          && !r.task.includes('is final')) {
          return opus({ stands: false, words: 'Drop the mark.' });
        }
        return opus({ confirmed: true, words: 'I have it.' });
      };
      const snapshot = () => Object.fromEntries(fs.readdirSync(kept, {
        recursive: true }).filter((f) => fs.statSync(path.join(kept, f))
        .isFile()).map((f) => [f, fs.readFileSync(path.join(kept, f))]));
      const write = async (text, found) => {
        const order = found.find((f) => f.why?.includes('Drop the mark'));
        if (!order) return `${text} x`;
        seen.ruled.push(text);
        return `Ours, ready ${'abcdef'[seen.ruled.length - 1]}.`;
      };
      const run = () => mendRound({ sections: SECTIONS, ask, write, kept,
        rows: kept, job: 'INT-test', drafts: [{ id: 'c1',
          text: 'Ours, marked live.', by: 'copywriter' }] });
      quiet = true;
      await run().catch((e) => e);
      const made = seen.ruled.length;
      if (mode === 'killed') {
        for (const [f, body] of Object.entries(seen.snap)) {
          fs.writeFileSync(path.join(kept, f), body);
        }
      }
      quiet = false;
      t.mock.timers.tick(60_000);
      await run().catch((e) => e);
      t.mock.timers.tick(7 * 3600_000);
      await run();
      t.mock.timers.tick(30 * 3600_000);
      const got = await run();
      assert.equal(seen.ruled.length, made, 'the draft is not made again');
      assert.match(got.get('c1').draft, /ready/);
    });
  }
}
