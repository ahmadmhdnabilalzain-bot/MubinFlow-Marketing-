// A ruled rule read: the writer gets the ruling's whole words and works
// once more, and only the reader's own yes to the changed draft ends it.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mendRound } from './lib/rule-reader.mjs';
import { ruleFolder } from './lib/had-testkit.mjs';

const BAD = 'marked live';
const RULED = 'Drop the mark from the first line and keep the rest.';
const SECTIONS = [{ id: 's/rules', sha: 'x', listed: ['a.md'],
  files: [{ path: 'a.md', sha: 'y', lines: 1, text: 'Rule A.' }] }];
const opus = (j) => ({ text: JSON.stringify(j), model: 'claude-opus-5-6' });
const fault = { file: 'a.md', line: 1, words: BAD, why: 'a mark',
  fix: 'drop it' };

async function round(write, yes = true) {
  const checked = [];
  const ask = async (r) => {
    if (r.system.startsWith('Rule read.')) {
      return opus({ findings: r.task.split('--- your')[0].includes(BAD)
        ? [fault] : [], notes: [], setAside: null });
    }
    if (r.task.includes('"settled"')) {
      checked.push(r.task);
      return opus({ settled: yes, words: yes ? 'It reads now.' : 'Not yet.' });
    }
    if (/ruling/i.test(r.system + r.task) && !r.task.includes('is final')) {
      return opus({ stands: false, words: RULED });
    }
    return opus({ confirmed: true, words: 'The writer drops it.' });
  };
  const given = [];
  const got = await mendRound({ ...ruleFolder(), sections: SECTIONS, ask,
    role: 'copywriter', drafts: [{ id: 'c1', text: `Ours, ${BAD}.` }],
    write: async (text, found) => {
      given.push(JSON.stringify(found));
      return found.some((f) => f.why.includes(RULED)) ? write(text) : text;
    } });
  const { record } = got.get('c1');
  return { record, talk: record.talks[0], given, checked };
}

test('ruled against: the writer is given the ruling and reread', async () => {
  const r = await round((d) => d.replace(BAD, 'ready'));
  assert.ok(r.given.at(-1).includes(RULED));
  assert.ok(r.talk.acted);
  assert.equal(r.talk.turns.at(-2)?.text, 'It reads now.');
  assert.equal(r.record.status, 'clear');
});

test('a ruled draft left as it was is not acted', async () => {
  const r = await round((d) => d);
  assert.equal(r.talk.acted, undefined);
  assert.equal(r.record.status, 'blocked');
});

test('the reader can still say no to the changed draft', async () => {
  const r = await round((d) => d.replace(BAD, 'ready'), false);
  assert.equal(r.talk.acted, undefined);
  assert.equal(r.record.status, 'blocked');
});

test('"stands" lifts no rule: the draft stays blocked', async () => {
  const fault0 = { ...fault };
  const ask = async (r) => {
    if (r.system.startsWith('Rule read.')) {
      return opus({ findings: r.task.split('--- your')[0].includes(BAD)
        ? [fault0] : [], notes: [], setAside: null });
    }
    if (r.task.includes('"settled"')) {
      return opus({ settled: false, words: 'Not yet.' });
    }
    if (/ruling/i.test(r.system + r.task) && !r.task.includes('is final')) {
      return opus({ stands: true, words: 'It reads fine.' });
    }
    return opus({ confirmed: true, words: 'I have it.' });
  };
  const got = await mendRound({ ...ruleFolder(), sections: SECTIONS, ask,
    role: 'copywriter', drafts: [{ id: 'c1', text: `Ours, ${BAD}.` }],
    write: async (text) => text });
  assert.equal(got.get('c1').record.status, 'blocked');
});
