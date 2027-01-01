// A talk the maker does not confirm, even after the manager's ruling,
// holds the work at every door that opens one: nothing is taken on.
import { jobTalks } from './lib/had-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/ts-load.mjs';
import { withUsage } from './lib/usage.mjs';
import { askRich } from './lib/rich-ask.mjs';
import { directStep, monitorsOf } from './lib/social-direct.mjs';
import { loopConfig } from './lib/gen-loop-config.mjs';
import { emptyReview } from './lib/gen-loop-testkit.mjs';
import { makeDirections } from './lib/social-directions.mjs';
import { drafter } from './lib/social-buyer-profile.mjs';
import { strategyStatements } from './lib/strategy-statements.mjs';
import { comparedWithBar } from './lib/film-bar.mjs';

/** A seat that never takes the work and never confirms the ruling. */
function no(prompt) {
  const p = String(prompt);
  if (p.includes('"stands"')) return '{"stands":true,"words":"It stands."}';
  if (p.includes('"confirmed"')) {
    return '{"confirmed":false,"words":"I do not have it."}';
  }
  return '{"settled":false,"words":"What of the buyer?"}';
}
/** What a door throws: its talk, and who still asks after the manager's
 * answer. The throw is what keeps the work from being taken on. */
const held = (talk, who, to) => ({ message: `talk ${talk}: ${who} with `
  + `${to} is answered, not confirmed (${who} still asks: `
  + 'I do not have it.)' });
const SCENE = 'An invented man at his desk in a warm office, calm light.';
const say = async (_role, _step, task) => no(task);
const engine = await (await import('./lib/talks.mjs')).talkRules();
/** A talk already gone up to the manager, kept from an earlier run. */
const gone = (channel, opener, to) => engine.marketingTalkForced(
  engine.marketingTalkOpen({ id: `${channel}#1`, client: 'c', channel,
    opener, to, question: 'Is the work right?' },
  '2026-12-25T09:00:00.000Z'));
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'holds-'));

test('rich media are not taken on', async () => {
  const text = JSON.stringify({ routes: [{ kind: 'film', why: 'a process' }],
    references: ['https://example.com/'] });
  await assert.rejects(askRich('c', async () => ({ text, costUsd: 0 }),
    undefined, undefined, { say, talks: jobTalks() }), held(
    'direction/rich-media#1',
    'film-editor', 'web-developer'));
});

test('the screens found are not taken on', async () => {
  const talks = jobTalks();
  const seats = await monitorsOf({ brandFor: async () => ({}),
    seeScreens: async () => [], door: async (_s, _r, _c, _o, run) => run(),
    talksOf: () => ({ talks }), talkSay: () => say })('c', 'o');
  await assert.rejects(seats.see(Buffer.from('p'), 1),
    held(
    'direction/screens/148de9c5a7a4#1',
    'generation-specialist', 'creative-director'));
});

test('the scenes directed again are not taken on', async () => {
  const w = { design: { copy: {}, cover: {}, slides: [] } };
  const ask = async (a) => {
    if (/"(settled|stands|confirmed)"/.test(a.task)) {
      return { text: no(a.task) };
    }
    // the loop's rule reader finds nothing to hold in the scenes
    if (String(a.system).includes('"findings"')) {
      return { text: '{"findings":[]}', costUsd: 0, model: a.model };
    }
    return String(a.carried ?? '').includes('## segment')
      && a.step === 'review' ? emptyReview(a)
      : { text: JSON.stringify({ picture: SCENE }), costUsd: 0 };
  };
  // the order's seams run a door inside its job, as here
  const inJob = { job: 'INT-holds', root: tmp(), service: 'social' };
  await assert.rejects(withUsage(inJob, () => directStep({ w, id: 'p1',
    talks: jobTalks(),
    review: 'Warmer light.', brief: {}, c: 'c', o: 'o', ask,
    // the owner's review hold (4ts) lifted: the talk is reached only then
    config: { ...loopConfig(), reviewHold: { held: false } },
    door: async (_s, _r, _c, _o, run) => run() })),
  held(
    'direction/scenes/p1#1',
    'generation-specialist', 'creative-director'));
});

test('the campaign directions are not taken on', async () => {
  const options = ['Bread baked before sunrise', 'Cakes for office days',
    'A tasting box at your door'].map((s) => ({ say: s, why: 'fresh' }));
  const ask = async () => ({ text: JSON.stringify({ options, pick: 1 }) });
  await assert.rejects(makeDirections({ ask, model: 'm', brief: {}, say,
    talks: jobTalks() }),
    held(
    'direction/campaign#1',
    'copywriter', 'creative-director'));
});

test('the drafted profile is not taken on', async () => {
  const draft = drafter({ ask: async () => ({ text: '{}' }),
    research: async () => [], model: 'm', brief: {}, say,
    talks: jobTalks() });
  await assert.rejects(draft({ missing: [] }), held(
    'stranger-buyer/positioning#1',
    'copywriter', 'marketing-strategist'));
});

test('the statements are not taken on', async () => {
  const dir = tmp();
  const put = (n, t) => { const f = path.join(dir, n);
    fs.writeFileSync(f, t); return f; };
  const statements = [...Array(10).keys()].map((n) => (n
    ? `S${n + 1} FAMILY-WIDE ${n}: a point.`
    : 'S1 FAMILY: one company, Alpha.'));
  const gates = await import(
    '../packages/marketing/src/marketing/index.ts');
  const seat = { id: 's', model: 'm', ask: async (a) => ({ costUsd: 0,
    text: /"stands"|"confirmed"/.test(a.prompt) ? no(a.prompt)
      : JSON.stringify({ statements }) }) };
  await assert.rejects(strategyStatements({ out: path.join(dir, 'out'),
    brief: put('b.md', 'snapshot: {"serviceLines":["Alpha (live)"]}'),
    facts: put('f.md', 'Facts.'), oldCopy: put('o.md', 'Old.') }, seat,
  gates, { ask: async (a) => ({ text: no(a.prompt), costUsd: 0 }) }),
  held(
    'direction/statements#1',
    'creative-director', 'marketing-strategist'));
});

test('a film that passes the bar is held while its talk is open',
  async () => {
    const dir = tmp();
    const out = path.join(dir, 'x.mp4');
    fs.writeFileSync(out, 'film');
    const bar = ['quality', 'editing', 'vfx', 'sfx', 'people'];
    const d = { compareBar: async () => ({ aspects: Object.fromEntries(bar
      .map((id) => [id, { pass: true, seen: 'fits' }])) }),
    barSay: say };
    fs.writeFileSync(path.join(dir, 'x-bar.json'), JSON.stringify({ talks: [
      gone('film-bar/x', 'creative-director', 'film-editor')] }));
    await assert.rejects(comparedWithBar({ out, id: 'x', dir, d, job: 'J-9' }),
      /film held against the bar: (talk .*|the ruling is )not confirmed/i);
  });
