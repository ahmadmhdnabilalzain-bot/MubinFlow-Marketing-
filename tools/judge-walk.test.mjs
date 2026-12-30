// The walk: every module in tools/lib that asks a judge through a model
// door is found by the door it asks through, and its reading is fed
// answers that judge nothing. None may be taken. A new judge must enter
// judge-walk-testkit.mjs: fed (READ), waiting on other work (WAITS), or
// said to be out of the walk's sight (judge-walk-unfed.json).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { GOOD, QUOTED, READ, WAITS, WAITS_UNFED }
  from './judge-walk-testkit.mjs';

const LIB = new URL('./lib/', import.meta.url).pathname;
// a channel or step named by a constant or a variable is a door too
const DOOR = new RegExp(['step: [^,\\n}]*[\'"](review|judge|read)[\'"]',
  'judging: true', 'channel: [\'"][a-z-]+[\'"]',
  '[{,]\\s*channel: [A-Za-z_][\\w.]*\\s*[,}]',
  '[{,]\\s*channel\\s*[,}]'].join('|'));
const ANSWER = new RegExp(['JSON\\.parse\\(', 'jsonOf\\(', 'jsonIn\\(',
  'parseDoc\\(', 'verdictOf\\(', 'readSaid\\(', 'readFault', 'ruleOf\\(',
  'haveOf\\(', 'aloneOf\\(', 'aloneSaid\\(',
  'madeOf\\(', 'madeJson\\('].join('|'));
const NOT = /testkit|standin|cases|fixture/;
const UNFED = JSON.parse(fs.readFileSync(new URL('./judge-walk-unfed.json',
  import.meta.url), 'utf8'));

const asks = (file) => {
  const s = fs.readFileSync(file, 'utf8');
  return DOOR.test(s) && ANSWER.test(s);
};
const modules = (dir, names) => names.map(String)
  .filter((f) => f.endsWith('.mjs') && !NOT.test(f)
    && !f.includes('.test.') && asks(path.join(dir, f)))
  .map((f) => f.slice(0, -4));
const TOOLS = path.dirname(LIB.replace(/\/$/, ''));
/** Judges in tools/lib by name; those beside it as "../name". */
const found = () => [...modules(LIB, fs.readdirSync(LIB,
  { recursive: true })), ...modules(TOOLS, fs.readdirSync(TOOLS))
  .map((n) => `../${n}`)];

const LISTS = ['faults', 'lost', 'wrong', 'broken', 'puzzling', 'standIns',
  'adjustments', 'findings', 'weakestFirst'];
export const SILENT = ['{}', '{"error":"x"}', '[]', '', '...', 'true',
  ...LISTS.flatMap((k) => [`{"${k}":"cut off"}`, `{"${k}":{"a":"x"}}`]),
  '{"settled":"true","words":"yes"}', '{"confirmed":"true","words":"yes"}',
  '{"stands":"true","words":"yes"}', '{"settled":true,"words":"..."}',
  '{"confirmed":true,"words":"..."}', '{"stands":true,"words":"..."}'];

const taken = async (read) => {
  const out = [];
  for (const text of SILENT) if (await read(text)) out.push(text);
  return out;
};

test('every judge found by its door is in the walk', () => {
  const known = [...Object.keys(READ), ...Object.keys(WAITS),
    ...Object.keys(WAITS_UNFED), ...Object.keys(UNFED)];
  assert.deepEqual(found().filter((m) => !known.includes(m)), []);
});

test('no name stands in the walk that is no longer needed', () => {
  const has = found();
  assert.deepEqual(Object.keys(UNFED).filter((m) => !has.includes(m)
    || READ[m] || WAITS[m]), []);
});

for (const [name, read] of Object.entries(READ)) {
  test(`${name}: an answer that judges nothing is not taken`, async () => {
    assert.deepEqual(await taken(read), []);
  });
}

for (const [name, read] of Object.entries(READ)) {
  test(`${name}: its good answer quoted by a blind seat is not taken`,
    async () => {
      for (const quoted of QUOTED) {
        assert.equal(await read(quoted(GOOD[name])), false);
      }
    });
}

// a probe that takes nothing at all would prove nothing
test('every fed reading takes its own good answer', async () => {
  const dead = [];
  for (const [name, read] of Object.entries(READ)) {
    if (!await read(GOOD[name])) dead.push(name);
  }
  assert.deepEqual(dead, []);
});

for (const [name, read] of Object.entries(WAITS)) {
  test(`${name}: still waits for its mend`, async () => {
    assert.notDeepEqual(await taken(read), [], `take ${name} off WAITS `
      + 'and into READ');
  });
}

test('who the walk still waits for, printed for the merge', (t) => {
  const waiting = [...Object.keys(WAITS), ...Object.keys(WAITS_UNFED)];
  t.diagnostic(`WAITING: ${waiting.join(', ') || 'none'}`);
  t.diagnostic(`NOT FED: ${Object.keys(UNFED).length}`);
  assert.deepEqual(Object.keys(WAITS_UNFED).filter((n) => n in WAITS), [],
    'a name waits in one list only');
  for (const [name, branch] of Object.entries(WAITS_UNFED)) {
    const file = fs.readFileSync(path.join(LIB, `${name}.mjs`), 'utf8');
    assert.ok(!file.includes('strict-answer.mjs'),
      `${name} is mended (${branch}): feed it and drop the name`);
  }
});
