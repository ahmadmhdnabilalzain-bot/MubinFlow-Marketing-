// The floor judge's answers file holds one header per call and its raw
// JSON. The concept's talk is given the judge's own words, each block read
// by itself; a block torn or without words is no words, so no pass.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import 'tsx';
import { judged } from './lib/preview-write.mjs';

const block = (body) => `--- claude-opus-5-6, USD 0.4\n${body}\n`;
const answer = (words) => JSON.stringify({ A: { type: 7 }, words });

async function said(file) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'judge-words-'));
  const k = { dir, round: 1, print: 'p', verdicts: [], calls: { judge: 0 },
    paid: { save() {} } };
  const d = { floor: async (a) => {
    fs.writeFileSync(`${a.out}.answers.txt`, file);
    return { outcome: 'pass' };
  } };
  const entry = {};
  const got = await judged({ id: 'a', headline: 'h' }, { job: 'J-1' }, d, k,
    path.join(dir, 'p.png'), entry, 'seen');
  return { said: got.said, kept: entry.judged };
}

test('a passing file gives the judge\'s own words, not the file',
  async () => {
    const got = await said(block(answer('A leads on type.')));
    assert.equal(got.said, 'A leads on type.');
    assert.equal(got.kept.said, 'A leads on type.');
  });

test('a returned one comes back with the words of every block',
  async () => {
    const got = await said(block(answer('B is crowded.'))
      + block(`\`\`\`json\n${answer('B stays crowded.')}\n\`\`\``));
    assert.equal(got.said, 'B is crowded.\nB stays crowded.');
  });

for (const [name, second] of [['torn', '{"A": {"type": 7}, "wor'],
  ['empty', ''], ['without words', '{"A": {"type": 7}}']]) {
  test(`a second block ${name} is no words and nothing is kept`,
    async () => {
      const got = await said(block(answer('A leads.')) + block(second));
      assert.equal(got.said, '');
      assert.equal(got.kept, undefined);
    });
}
