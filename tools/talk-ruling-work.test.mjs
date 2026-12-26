// The work itself is in every ruling ask (the lead on LEDGER 5dp): every
// talk a tools channel of org/talk-channels.json opens hands its work over
// with the talk; the model door adds it to the ruling (ruling-case.mjs).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { settle } from './lib/talks.mjs';
import { jobTalks } from './lib/had-testkit.mjs';

const root = new URL('../', import.meta.url);
const read = (f) => fs.readFileSync(new URL(f, root), 'utf8');
const { channels } = JSON.parse(read('org/talk-channels.json'));

/** The calls that open or take up a talk a manager may rule on. */
const OPENS = /(?<![\w.])(settle|seatTalk|settleSoFar|judgeTalk|mendTalk)\(/g;
const RAISES = /(?<![\w.])raiseNow\(/g;
// a property of the talk, spelled out or the shorthand: never a call
const GIVES = /(?<![\w.])(material|work|shown):|[{,]\s*material\s*[,}]/;

/** The text from `at` to the bracket that closes the one at `from`. */
function whole(text, at, from) {
  let depth = 0;
  let i = from;
  for (; i < text.length; i += 1) {
    if ('({['.includes(text[i])) depth += 1;
    else if (')}]'.includes(text[i])) {
      depth -= 1;
      if (depth === 0) break;
    }
  }
  return text.slice(at, i + 1);
}

/** The statement that makes `name`: to where its brackets close. */
function statementOf(text, name) {
  const at = new RegExp(`^ *(export )?(const ${name} = |(async )?function `
    + `${name}\\()`, 'm').exec(text);
  if (!at) return null;
  const out = [];
  let depth = 0;
  for (const line of text.slice(at.index).split('\n')) {
    out.push(line);
    depth += [...line].filter((c) => '({['.includes(c)).length
      - [...line].filter((c) => ')}]'.includes(c)).length;
    if (depth <= 0 && /[;}]$/.test(line)) break;
  }
  return out.join('\n');
}

/** True where `name` is made from something that gives work. A local
 * builder is read itself: what it is handed it may drop. */
function made(text, name) {
  const own = statementOf(text, name);
  if (own === null) return false;
  const builder = /^ *const \w+ = (\w+)\(/.exec(own)?.[1];
  return builder && statementOf(text, builder)
    ? made(text, builder) : GIVES.test(own);
}

// the shared helpers: each passes on the work its own caller gives
const HELPERS = ['talks.mjs', 'talk-say.mjs', 'talk-seats.mjs',
  'judge-talk.mjs'];
// `settle` of these files is their own function, no talk
const NOT_A_TALK = /settle\((page\)|cues, lim|root, j, ctx|ctx\)|f, screen)/;
// an object with no `rule` and nothing spread into it is never ruled on
const NEVER_RULED = /^\w+\([^{}()]+,\s*\{(?![\s\S]*(\brule\b|\.\.\.))/;
const sites = [...new Set(channels.filter((c) => c.road === 'tools')
  .flatMap((c) => c.sites))]
  .filter((f) => f.startsWith('tools/') && f.endsWith('.mjs'));

/** The calls of `file` that hand no work over. */
function without(file) {
  if (HELPERS.some((h) => file.endsWith(`/${h}`))) return [];
  const text = read(file);
  if (!/from ['"][./]*talk[\w-]*\.mjs['"]/.test(text)) return [];
  const calls = [...text.matchAll(OPENS), ...text.matchAll(RAISES)];
  return calls.filter((m) => {
    if (/function\s+$/.test(text.slice(0, m.index))) return false;
    const call = whole(text, m.index, m.index + m[0].length - 1);
    if (NOT_A_TALK.test(call) || NEVER_RULED.test(call)
      || GIVES.test(call)) return false;
    // the talk is built elsewhere in the file: there it gives the work
    const names = [...call.matchAll(
      /\.\.\.(\w+)|^\w+\(\s*[\w.]+,\s*(\w+)\b/g)].map((n) => n[1] ?? n[2]);
    return !names.some((n) => made(text, n));
  }).map((m) => `${file}:${text.slice(0, m.index).split('\n').length}`);
}

test('every talk of every tools channel hands its work to a ruling', () => {
  assert.ok(sites.length > 80, `${sites.length} files looked at`);
  assert.deepEqual(sites.flatMap(without), []);
});

test('a talk that gives no work is found', () => {
  assert.equal(GIVES.test("settle(talks, { id, rule, have })"), false);
  assert.equal(GIVES.test('settle(talks, { id, material: () => x })'), true);
  assert.equal(NOT_A_TALK.test('settle(ctx.record.talks, {'), false);
  assert.equal(NEVER_RULED.test('settle(talks, { id, rule, have })'), false);
});

const spec = (over) => ({ id: 'x/1', channel: 'direction',
  opener: 'copywriter', answerer: 'web-developer', about: 'Is it usable?',
  event: 'answerer', answer: 'A draft.', spent: true,
  read: async () => ({ settled: false, words: 'No.' }),
  again: async () => 'Another.', have: async () =>
    '{"confirmed":true,"words":"I have it."}', act: null, ...over });

test('a ruling with no work is refused aloud before anyone is asked',
  async () => {
    let asked = 0;
    const rule = async () => {
      asked += 1;
      return '{"stands":true,"words":"It stands."}';
    };
    for (const material of [undefined, () => '', () => undefined]) {
      await assert.rejects(settle(jobTalks(), spec({ rule, material })),
        /x\/1: a ruling was asked with no work/);
    }
    assert.equal(asked, 0);
    // where no work can be, the caller says why: that is what goes
    await settle(jobTalks(), spec({ rule,
      material: () => 'No draft exists: the maker never filed one.' }));
    assert.equal(asked, 1);
  });
