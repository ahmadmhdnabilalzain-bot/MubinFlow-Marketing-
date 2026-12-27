// After a ruling the asker of a pair sees the new work itself: both sides'
// files or texts. The judge here says yes only where what it is handed
// carries the mark, which the maker puts in only if told the ruling.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { had, ruled } from './lib/had-testkit.mjs';
import { mediaTalk } from './lib/media-talk.mjs';
import { pairTalk } from './lib/pair-talk.mjs';
import { fileBeat as interfaces } from './interface-beat.mjs';
import { fileBeat as templates } from './templates-beat.mjs';

const RULING = 'Move the named thing. RULED-7Q';
const DONE = 'MOVED7Q';
const RIVAL = 'THE-RIVAL-PIECE';
const still = (words) => [{ name: 'a.png', bytes: Buffer.from(words) }];

/** The seats; `got` is each yes-or-no call of the asker after the ruling. */
function seats() {
  const seen = { told: false, got: [] };
  const sent = (c) => `${c.task}\n${(c.files ?? [])
    .map((f) => Buffer.from(f.bytes).toString()).join('\n')}`;
  const say = async (_who, c) => {
    if (c.task.startsWith('The manager ruled')) {
      seen.told = c.task.includes(RULING);
      return '{"takes":true,"words":"I will."}';
    }
    if (c.task.startsWith('Rule on')) return ruled(RULING, false);
    if (!c.task.includes('"settled"')) return had('I have it');
    seen.got.push(sent(c));
    return JSON.stringify({ settled: sent(c).includes(DONE), words: 'Seen.' });
  };
  return { seen, say };
}

const ROADS = {
  'template beat': (file, say) => ({
    round: (n, ours, more) => templates(file, { template: 't', round: n,
      rival: { slug: 'r' }, reasons: { verdict: ['weak type'] },
      outcome: 'lose', version: 'v1', ...more }, say, still(ours),
    still(RIVAL)) }),
  'interface beat': (file, say) => ({
    round: (n, ours, more) => interfaces(file, { pair: 'p', date: `d${n}`,
      outcome: 'rival', rounds: [{ reason: 'no steps', outcome: 'rival' }],
      version: 'v1', ...more }, say, ours, RIVAL) }),
  'pair judge': (file, say) => ({
    round: (n, ours, more) => pairTalk(file, { round: n, outcome: 'lose',
      reasons: { verdict: ['weak type'] }, version: 'v1', ...more }, {
      maker: 'logo-designer', say, pictures: still(ours),
      rival: { pictures: still(RIVAL) }, job: 'INT-logo-beat' }) }),
};
const WON = { 'template beat': { outcome: 'win', version: 'v2' },
  'pair judge': { outcome: 'win', version: 'v2' },
  'interface beat': { outcome: 'ours', version: 'v2' } };

async function run(t, name, fresh) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sees-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
  const file = path.join(dir, 'v.json');
  const { seen, say } = seats();
  const road = ROADS[name](file, say);
  for (let n = 1; n <= 4; n += 1) await road.round(n, 'the old piece');
  const piece = fresh && seen.told ? `a new piece ${DONE}` : 'another piece';
  await road.round(9, piece, WON[name]);
  process.exitCode = 0;
  const talk = JSON.parse(fs.readFileSync(file)).talks[0];
  return { acted: Boolean(talk.acted), got: seen.got, piece };
}

for (const name of Object.keys(ROADS)) {
  test(`${name}: the asker sees both pieces and passes the change`,
    async (t) => {
      const w = await run(t, name, true);
      const last = w.got.at(-1) ?? '';
      assert.ok(last.includes(w.piece), 'the new piece was not handed over');
      assert.ok(last.includes(RIVAL), 'the rival was not handed over');
      assert.equal(w.acted, true);
    });
  test(`${name}: a new piece without the change is not acted`, async (t) => {
    const w = await run(t, name, false);
    assert.ok((w.got.at(-1) ?? '').includes(w.piece), 'not handed over');
    assert.equal(w.acted, false);
  });
}

/** A media review, ruled; then one new take judged, `words` in it. */
async function media(t, fresh) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sees-media-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const take = path.join(dir, 'a.png');
  fs.writeFileSync(take, 'the old take');
  const a = { out: path.join(dir, 'r.md'), job: 'J1', step: 's',
    piece: 'one', role: 'creative-director', maker: 'film-editor',
    media: [take] };
  const { seen, say } = seats();
  const run = () => mediaTalk({ a, returned: true, say,
    text: 'Judged.\nVerdict: returned' });
  let got;
  for (let i = 0; i < 6 && !got?.talk.ruler; i += 1) got = await run();
  // the maker reads the ruling whole on the held talk's own words
  const told = JSON.stringify(got.talk.turns).includes(RULING);
  const words = fresh && told ? `a new take ${DONE}` : 'another take';
  fs.writeFileSync(take, words);
  got = await run();
  return { acted: Boolean(got.talk.acted), got: seen.got.at(-1) ?? '',
    words };
}

for (const [name, fresh] of [['passes the change', true],
  ['without the change is not acted', false]]) {
  test(`media review: the new take is seen, and ${name}`, async (t) => {
    const w = await media(t, fresh);
    assert.ok(w.got.includes(w.words), 'the new take was not handed over');
    assert.equal(w.acted, fresh);
  });
}
