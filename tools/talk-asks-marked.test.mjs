// No ask of a talk goes out unchecked: every built channel on the tools
// road marks its ask so the door asks for the points beside the words,
// or says itself that it is a turn.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { seatAsk } from './lib/approval-seats.mjs';
import { readTurn, turnAsked } from './lib/talk-door.mjs';
import { askFiles, bareAsks } from './lib/talk-asks.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const channels = JSON.parse(fs.readFileSync(
  path.join(ROOT, 'org/talk-channels.json'), 'utf8')).channels;

const MARK = new RegExp(['"settled":\\s?true\\|false', '"confirmed":\\s?true',
  '"stands":\\s?true', 'You were asked to mend these points',
  'still finds the points', '"SETTLED: "', 'In "words", each in',
  '\\b(HAVE_ASK|RULE_ASK|TALK_FORM|TAKE_ASK|FULL)\\b',
  '\\bturn: '].join('|'));
// these hold the marks to read them, so they are no channel's ask
const DOORS = /lib\/(talks|talk-door|claude-ask)\.mjs$/;

const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const imports = (f) => [...read(f).matchAll(/from '(\.[^']+\.mjs)'/g)]
  .map((m) => path.join(path.dirname(f), m[1]))
  .filter((x) => !DOORS.test(x) && fs.existsSync(path.join(ROOT, x)));
/** A channel's asks: in its own files, or in what they import. */
export const unmarked = (rows, text = read, near = imports) => rows
  .filter((c) => c.built && c.road === 'tools')
  .filter((c) => !c.sites.filter((f) => f.endsWith('.mjs'))
    .flatMap((f) => [f, ...near(f)]).some((f) => MARK.test(text(f))))
  .map((c) => c.id);

test('every built channel of the tools road marks its ask', () => {
  assert.deepEqual(unmarked(channels), []);
});

test('a planted channel with a bare ask is found', () => {
  const planted = [{ id: 'bare', road: 'tools', built: true,
    sites: ['tools/lib/bare.mjs'] }];
  assert.deepEqual(unmarked(planted, () => 'Do you agree?', () => []),
    ['bare']);
});

// each ask, not each file: a bare one beside a marked one is seen
const listed = JSON.parse(fs.readFileSync(
  path.join(ROOT, 'tools/talk-asks.json'), 'utf8'));
const counts = (found) => Object.fromEntries(found
  .map((f) => [f.file, f.bare]));
const pinned = Object.fromEntries(Object.entries(listed)
  .map(([file, x]) => [file, x.bare]));

test('every ask that names a channel is marked, or its reason is filed',
  () => {
    assert.deepEqual(counts(bareAsks(askFiles(ROOT), channels)), pinned);
    for (const [file, x] of Object.entries(listed)) {
      assert.ok([x.why].flat().join(' ').length > 20, `${file}: no reason`);
    }
  });

const BARE = "\nawait ask({ channel: 'consult', task: 'Do you agree?' });\n";
for (const [road, file] of [['tools', 'tools/lib/hand-over.mjs'],
  ['engine', 'packages/engine/src/marketing/talk-filing.ts']]) {
  test(`a bare ask planted on the ${road} road is found`, () => {
    const files = askFiles(ROOT, { [file]: read(file) + BARE });
    const got = counts(bareAsks(files, channels));
    assert.equal(got[file], (pinned[file] ?? 0) + 1);
  });
}

test('the mend after a review talk asks for the maker\'s points', async () => {
  const src = read('tools/lib/chat-ask.mjs');
  const said = /const TALK_MEND = '([^']+)'/.exec(src)?.[1];
  assert.deepEqual(turnAsked({ task: `${said}` }),
    { json: false, kind: 'work' });
});

/** What the approval road hands the seat for one step of a talk. */
async function handed(kind, more = {}) {
  let got;
  const call = async (o) => {
    got = o;
    return { model: o.model, text: '{"words":"x"}', costUsd: 0 };
  };
  await seatAsk({ root: ROOT, docOf: () => 'the document', call })({ kind,
    seat: 'creative-director', asker: 'copywriter', question: 'Why?',
    decision: 'Kept.', artifact: 'strategy', ...more });
  return got;
}

test('a consult and its answer are asked for their points', async () => {
  for (const kind of ['consult', 'answer', 'confirm', 'have', 'rule']) {
    assert.ok(turnAsked(await handed(kind)), kind);
  }
  assert.equal(turnAsked(await handed('remake')), undefined);
});

test('the points of a consult are filed under its own words', async () => {
  const how = turnAsked(await handed('consult'));
  const got = readTurn(how, JSON.stringify({ stance: 'return',
    reasons: ['The price is hidden.', 'Show it first.'], points: {} }));
  assert.equal(got.turns[0].words, 'The price is hidden.; Show it first.');
});
