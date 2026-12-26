// A round that stops keeps what it paid for: the readings are on file, and
// a talk is filed before its maker is paid to mend.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { mendRound } from './lib/rule-reader.mjs';
import { mendTalk } from './lib/talk-seats.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'read-crash-'));
const SECTIONS = [{ id: 's/rules', sha: 'x', listed: ['a.md'],
  files: [{ path: 'a.md', sha: 'y', lines: 1, text: 'Rule A.' }] }];
const fault = { file: 'a.md', line: 1, words: 'marked live', why: 'a mark',
  fix: 'drop it' };

test('a reading already paid for is not bought again', async () => {
  const kept = tmp();
  let reads = 0;
  const ask = async (r) => {
    if (!r.system.startsWith('Rule read.')) {
      return { text: '{"settled":true,"words":"It goes."}',
        model: 'claude-opus-5-6' };
    }
    reads += 1;
    const findings = r.task.split('--- your')[0].includes('marked live')
      ? [fault] : [];
    return { model: 'claude-opus-5-6', text: JSON.stringify({ findings,
      notes: [], setAside: null }) };
  };
  const run = (write) => mendRound({ sections: SECTIONS, ask, write, kept,
    rows: kept, job: 'INT-test',
    drafts: [{ id: 'c1', text: 'Ours, marked live.', by: 'copywriter' }] });
  await assert.rejects(run(async () => {
    throw new Error('the writer run failed');
  }), /writer run failed/);
  assert.equal(reads, 1);
  const got = await run(async (d) => d.replace('marked live', 'ready'));
  assert.equal(got.get('c1').record.status, 'clear');
  assert.equal(reads, 3, 'the first reading was bought twice');
});

test('a mend talk is on file before the maker is paid', async () => {
  const talks = [];
  let filed = null;
  await assert.rejects(mendTalk(talks, { id: 'J/screens', channel:
    'app-look', opener: 'creative-director', answerer: 'graphic-designer',
    points: ['the button is hidden'], look: async () => [],
    save: () => { filed = structuredClone(talks); },
    remake: async () => {
      assert.equal(filed?.at(-1)?.state, 'open', 'nothing was filed');
      throw new Error('the maker failed');
    } }), /maker failed/);
});
