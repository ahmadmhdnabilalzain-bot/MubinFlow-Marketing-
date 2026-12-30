// A rule round files what it reads and says (kept), so a run that stopped
// or was held reads and writes nothing twice (lib/rule-filed.mjs).
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { generate, PieceBlocked } from './lib/gen-loop.mjs';
import { config, fakeModel, fakeRender, job }
  from './lib/gen-loop-testkit.mjs';
import { had, ruled, ruleFolder, lifting } from './lib/had-testkit.mjs';
import { writeSet } from './lib/prompt-set.mjs';
import { mendRound } from './lib/rule-reader.mjs';
import { releaseHeld } from './lib/talk-release.mjs';

/** The held row is on file, and the account manager releases it. */
const release = (rows, talks = rows) => {
  assert.match(fs.readFileSync(path.join(rows, 'held.json'), 'utf8'),
    /rule-read/);
  assert.ok(releaseHeld(talks, 'The answer has come: ask again.',
    'account-manager').length > 0);
};

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'rule-kept-'));
const SECTIONS = [{ id: 's/rules', sha: 'x', listed: ['a.md'],
  files: [{ path: 'a.md', sha: 'y', lines: 1, text: 'Rule A.' }] }];

test('every caller of the rule read files its round', () => {
  const lib = 'tools/lib';
  const bare = [];
  for (const name of fs.readdirSync(lib)) {
    if (!name.endsWith('.mjs') || name === 'rule-reader.mjs') continue;
    const text = fs.readFileSync(path.join(lib, name), 'utf8');
    for (const m of text.matchAll(/\bmend(Round|Rules)\(\{/g)) {
      let depth = 0;
      let end = m.index;
      for (; end < text.length; end += 1) {
        if (text[end] === '(') depth += 1;
        if (text[end] === ')' && (depth -= 1) === 0) break;
      }
      if (!/\bkept\b/.test(text.slice(m.index, end))) bare.push(name);
    }
  }
  assert.deepEqual(bare, []);
});

/** The reader finds the mark while it is there; the manager says the draft
 * stands, which lifts no rule; a side says it has the ruling only where
 * `yes`. */
const reader = (yes, seen, mark, file = 'a.md') => (r) => {
  seen.push(r.system.startsWith('Talk.') ? 'talk' : 'read');
  // a ruling may not be a side's own words said back
  const words = 'It stands as it is.', rules = 'Keep it, as ruled.';
  if (lifting(r.task)) return lifting(r.task);
  if (r.system.startsWith('Talk.')) {
    return JSON.stringify(r.system.includes('"confirmed"')
      ? { confirmed: yes, words } : { stands: true, words: rules });
  }
  return JSON.stringify({ findings: r.task.split('--- your')[0]
    .includes(mark) ? [{ file, line: 1, words: mark,
      why: 'a mark', fix: 'drop it' }] : [], notes: [], setAside: null });
};

test('a held piece run again is neither drafted nor read again',
  async () => {
    const folder = { dir: tmp() };
    const run = (yes, seen) => {
      const base = fakeModel({});
      const read = reader(yes, seen, 'draft v2');
      return generate(job(), { config: config(false), folder,
        sections: () => SECTIONS, render: fakeRender(),
        model: async (c) => {
          if (c.channel === 'rule-read') {
            return { text: read(c), model: 'claude-opus-5-6' };
          }
          if (c.channel !== 'loop-review' && !c.work) return base(c);
          if (c.work === 'draft') seen.push('draft');
          return base(c);
        } });
    };
    const first = [];
    await assert.rejects(run(false, first), PieceBlocked);
    assert.ok(first.includes('draft'));
    const reads = path.join(folder.dir, 'talks');
    release(folder.dir, path.join(reads, fs.readdirSync(reads)
      .find((n) => n.startsWith('rules-'))));
    const second = [];
    await assert.rejects(run(true, second), PieceBlocked);
    assert.deepEqual([...new Set(second)], ['talk']);
  });

const MAKER = 'google/nano-banana-3';
const JOBS = [{ id: 'desk', brief: 'A walnut desk in a study.' }];
const BREAK = 'A walnut desk with our gold award seal on it.';

test('a held prompt set run again writes and reads nothing', async () => {
  const kept = tmp();
  const run = (yes, seen) => {
    const read = reader(yes, seen, BREAK,
      'docs/standards/maker-refusals.md');
    const ask = async (q) => {
      const out = (text) => ({ text, costUsd: 0.01, callId: 'c',
        model: 'claude-opus-5-6' });
      if (q.set) {
        seen.push('write');
        return out(JSON.stringify({ prompts: [{ id: 'desk',
          prompt: BREAK, followed: [1] }] }));
      }
      if (q.record) {
        return out(JSON.stringify({ records: [] }));
      }
      if (q.mend) {
        seen.push('mend');
        return out(JSON.stringify({ prompt: BREAK }));
      }
      return out(read(q));
    };
    return writeSet({ ask, maker: MAKER, jobs: JOBS, kept,
      rows: kept, job: 'INT-test' });
  };
  const first = [];
  assert.ok((await run(false, first)).faults.desk);
  release(kept);
  const second = [];
  await run(true, second);
  assert.deepEqual([...new Set(second)], ['talk']);
});

/** A round on a draft that brings `talks` on its record, in a new folder. */
const carried = async (yes, seen, talks) => {
  const read = reader(yes, seen, 'marked live');
  const out = await mendRound({ ...ruleFolder(), sections: SECTIONS,
    role: 'copywriter',
    ask: async (r) => ({ text: read(r), model: 'claude-opus-5-6' }),
    write: async (d) => { seen.push('write'); return d; },
    drafts: [{ id: 'c1', text: 'Ours, marked live.', talks }] });
  return out.get('c1').record;
};

/** `talks` as the account manager's release leaves them on a record. */
const afterRelease = (talks) => {
  const dir = tmp();
  const file = path.join(dir, 'talks.json');
  fs.writeFileSync(file, JSON.stringify(talks));
  releaseHeld(dir, 'The answer has come: ask again.', 'account-manager');
  return JSON.parse(fs.readFileSync(file, 'utf8'));
};

test('a round with nowhere to file is refused before any call', async () => {
  for (const gone of ['kept', 'rows', 'job']) {
    const none = async () => assert.fail('called');
    await assert.rejects(mendRound({ ...ruleFolder(), [gone]: undefined,
      sections: SECTIONS, ask: none, write: none,
      drafts: [{ id: 'c1', text: 'Ours.' }] }),
    new RegExp(`files nowhere: no ${gone}`));
  }
});

test('a draft brought with a ruled talk is not written again', async () => {
  const first = await carried(false, []);
  assert.equal(first.status, 'blocked');
  // still held: not even asked; released: only the missing yes is asked
  for (const [talks, status, asked] of [
    [structuredClone(first.talks), 'blocked', []],
    [afterRelease(first.talks), 'blocked', ['talk', 'read']]]) {
    const seen = [];
    assert.equal((await carried(true, seen, talks)).status, status);
    assert.deepEqual([...new Set(seen)], asked);
  }
});

test('an old ruling does not let a new draft\'s fault stand', async () => {
  const seen = [];
  const ruledBefore = (await carried(true, [])).talks;
  const got = await carried(true, seen, ruledBefore);
  assert.ok(got.history.length > 0);
  assert.ok(seen.includes('write'), 'the fault is mended, not let stand');
});
