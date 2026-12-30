// A ruling against a draft, confirmed late: the writer works once, on the
// ruling, and the block and its row go. Never blocked with nothing to do.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { mendRound } from './lib/rule-reader.mjs';
import { ruleFolder } from './lib/had-testkit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const BAD = 'marked live';
const RULED = 'Drop the mark from the first line and keep the rest.';
const SECTIONS = [{ id: 's/rules', sha: 'x', listed: ['a.md'],
  files: [{ path: 'a.md', sha: 'y', lines: 1, text: 'Rule A.' }] }];
const opus = (j) => ({ text: JSON.stringify(j), model: 'claude-opus-5-6' });
const fault = { file: 'a.md', line: 1, words: BAD, why: 'a mark',
  fix: 'drop it' };

/** One draft under a ruling: `w.yes` once the writer's side confirms. */
function world() {
  const w = { folder: ruleFolder(), yes: false, given: [], writes: true };
  const ask = async (r) => {
    if (r.system.startsWith('Rule read.')) {
      return opus({ findings: r.task.split('--- your')[0].includes(BAD)
        ? [fault] : [], notes: [], setAside: null });
    }
    if (r.task.includes('"settled"')) {
      return opus({ settled: true, words: 'It reads now.' });
    }
    if (/ruling/i.test(r.system + r.task) && !r.task.includes('is final')) {
      return opus({ stands: false, words: RULED });
    }
    return opus(w.yes ? { confirmed: true, words: 'The writer drops it.' }
      : { confirmed: false, words: 'Say it again.' });
  };
  w.order = path.join(w.folder.rows, 'order.json');
  w.rows = () => openRows(w.order, w.folder.job);
  w.run = async () => (await mendRound({ ...w.folder, sections: SECTIONS,
    ask, role: 'copywriter', drafts: [{ id: 'c1', text: `Ours, ${BAD}.` }],
    write: async (text, found) => {
      w.given.push(JSON.stringify(found));
      return w.writes ? text.replace(BAD, 'ready') : text;
    } })).get('c1').record;
  return w;
}

for (const release of [false, true]) {
  for (const minutes of [10, 60, 360]) {
    test(`a yes ${minutes} min late, released ${release}: one ruled write`,
      async (t) => {
        t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
        const w = world();
        w.writes = false;
        assert.equal((await w.run()).status, 'blocked');
        assert.equal(w.rows().length, 1);
        if (release) {
          for (const r of w.rows()) {
            await releaseRow(w.order, w.folder.job, { matter: r.matter,
              words: 'Ask again.', by: 'account-manager' });
          }
        }
        t.mock.timers.setTime(Date.now() + minutes * 60_000);
        w.yes = true;
        w.writes = true;
        w.given = [];
        const got = await w.run();
        assert.deepEqual([got.status, w.rows().length, w.given.length],
          ['clear', 0, 1], fs.readdirSync(w.folder.rows).join());
        assert.ok(w.given[0].includes(RULED), 'the write follows the ruling');
        w.given = [];
        assert.equal((await w.run()).status, 'clear');
        assert.deepEqual(w.given, []);
      });
  }
}

test('a ruled draft that is clean by now: only the reader, nothing written',
  async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const w = world();
    w.writes = false;
    await w.run();
    const file = path.join(w.folder.kept, 'draft-c1.json');
    const filed = JSON.parse(fs.readFileSync(file, 'utf8'));
    fs.writeFileSync(file, JSON.stringify({ ...filed,
      text: filed.text.replace(BAD, 'ready') }));
    t.mock.timers.setTime(Date.now() + 10 * 60_000);
    w.yes = true;
    w.given = [];
    const got = await w.run();
    assert.deepEqual([got.status, w.rows().length, w.given.length],
      ['clear', 0, 0]);
  });
