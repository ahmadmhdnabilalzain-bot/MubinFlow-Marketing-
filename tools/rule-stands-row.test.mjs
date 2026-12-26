// A ruling that lets a draft stand lifts no rule finding: the draft stays
// blocked, so it has one row that says why, and a release of that row has
// the writer work on it again.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { openRows } from './lib/held-rows.mjs';
import { mendRound } from './lib/rule-reader.mjs';
import { modelOfAgent } from './lib/seat-model.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const BAD = 'marked live';
const SECTIONS = [{ id: 's/rules', sha: 'x', listed: ['a.md'],
  files: [{ path: 'a.md', sha: 'y', lines: 1, text: 'Rule A.' }] }];
const opus = (j) => ({ text: JSON.stringify(j),
  model: modelOfAgent('quality-reviewer') });
const ask = async (r) => {
  if (!r.system.startsWith('Rule read.')) {
    const words = 'The mark goes; the writer drops it.';
    if (r.system.includes('"settled"')) {
      return opus({ settled: true, words });
    }
    return opus(r.system.includes('"confirmed"')
      ? { confirmed: true, words } : { stands: true, words });
  }
  return opus({ findings: r.task.split('--- your')[0].includes(BAD)
    ? [{ file: 'a.md', line: 1, words: BAD, why: 'a mark',
      fix: 'drop it' }] : [], notes: [], setAside: null });
};

test('a draft left blocked by a ruling has one row, and moves on release',
  async () => {
    const rows = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-'));
    const at = { rows, kept: path.join(rows, 'rule-reads'), job: 'INT-rr' };
    let mends = false;
    const run = async () => (await mendRound({ sections: SECTIONS, ask,
      write: async (d) => (mends ? d.replace(BAD, 'ready') : d),
      role: 'copywriter', drafts: [{ id: 'c1', text: `Ours, ${BAD}.` }],
      ...at })).get('c1').record;
    const open = () => openRows(path.join(rows, 'order.json'), 'INT-rr');
    assert.equal((await run()).status, 'blocked');
    assert.equal((await run()).status, 'blocked');
    assert.equal(open().length, 1, JSON.stringify(open()));
    assert.match(open()[0].why, /c1 is blocked.*a\.md:1.*a mark/);
    mends = true;
    // unanswered, nothing more is bought or written
    assert.equal((await run()).status, 'blocked');
    await releaseRow(path.join(rows, 'order.json'), 'INT-rr', {
      matter: open()[0].matter, words: 'Mend it.', by: 'account-manager' });
    assert.equal((await run()).status, 'clear');
    assert.deepEqual(open(), []);
  });
