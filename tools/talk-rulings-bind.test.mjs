// A manager's ruling binds (LEDGER 5df, 5dg). Each real function runs with
// stand-in seats that never agree, so the talk goes up. A ruling that
// stands lets the work go on as it is; one that does not stand makes the
// maker act on it before anything goes on or is paid.
import { lifting } from './lib/had-testkit.mjs';
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { readComment } from './lib/comment-reading.mjs';
import { makeDirections } from './lib/social-directions.mjs';
import { directStep, monitorsOf } from './lib/social-direct.mjs';
import { config, stepAsk } from './lib/gen-loop-testkit.mjs';
import { lockStep } from './lib/social-lock.mjs';

/** The reader's no is one of taste. */
const lifted = (task) => lifting(task, { 'The colour is flat': 'colour' });
const WORDS = 'Change the second one before anything else.';

/** The seats of one talk, and what was made before and after its ruling.
 * `make(n)` is the maker's n-th answer. */
function talk(stands, make) {
  const made = [];
  let ruled = false;
  const say = (step, task) => {
    const lift = task && lifted(task);
    if (lift) return lift;
    if (step === 'rule') {
      ruled = true;
      return JSON.stringify({ stands, words: WORDS });
    }
    // the asker's own check of the work made again
    if (step === 'confirm') return '{"settled":true,"words":"Good."}';
    return JSON.stringify(step === 'have'
      ? { confirmed: true, words: 'I have it.' }
      : { settled: false, words: 'The colour is flat.' });
  };
  const maker = (task) => {
    made.push({ task, after: ruled });
    return make(made.length);
  };
  const check = (got, numberOf) => {
    assert.ok(ruled, 'the talk never went up to a ruling');
    const after = made.filter((m) => m.after);
    if (stands) {
      assert.equal(after.length, 0, 'a ruling that stands remakes nothing');
    } else {
      assert.equal(after.length, 1, 'the maker did not act on the ruling');
      assert.match(after[0].task, new RegExp(WORDS));
    }
    if (numberOf) assert.equal(numberOf(got), made.length);
  };
  return { say, maker, check };
}

// the talk form a seat is asked in, where the call carries no step name
const stepOf = (system) => (system.includes('Rule on') ? 'rule'
  : system.includes('you have this ruling') ? 'have' : 'read');

async function reading(stands) {
  const t = talk(stands, (n) => JSON.stringify({ changes_piece: true,
    about_piece: [`note ${n}`] }));
  const got = await readComment({ model: 'm', comment: 'bigger photo',
    service: 'social', keep: { talks: [], id: 'c/a1/reading' },
    ask: async (q) => ({ text: lifted(q.task) ?? (
      q.system.includes('Confirm or not') || q.system.includes('Rule on')
        || q.system.includes('this ruling')
        ? t.say(stepOf(q.system)) : t.maker(q.task)) }) });
  t.check(got, (r) => Number(r.aboutPiece[0].split(' ')[1]));
}

const option = (say) => ({ say, why: 'It fits the shop.' });
async function campaign(stands) {
  const t = talk(stands, (n) => JSON.stringify({ pick: 1, options: [
    option(`Morning bread ${n}`), option('A queue at the door'),
    option('The baker sleeps at last')] }));
  const got = await makeDirections({ model: 'm', brief: {}, talks: [],
    ask: async (q) => ({ text: t.maker(q.task) }),
    say: async (role, step, task) => t.say(step, task) });
  t.check(got, (r) => Number(r.options[0].say.split(' ')[2]));
}

async function screens(stands) {
  const t = talk(stands, (n) => ({ take: n }));
  const see = monitorsOf({ brandFor: async () => ({}),
    seeScreens: async (b, n, phone, asked) => t.maker(String(asked)),
    door: (name, role, c, o, run) => run(),
    talksOf: () => ({ talks: [], save: async () => {} }),
    talkSay: () => async (role, step, task) => t.say(step, task) });
  const got = await (await see('c', 'o')).see(Buffer.from('shot'), 1, false);
  t.check(got, (r) => r.take);
}

const SCENE = 'A baker aged 44 lifts a tray from the oven in a small shop '
  + 'at dawn, warm side light, 35mm lens, calm wall above for the headline.';
async function scenes(stands) {
  const t = talk(stands, (n) => JSON.stringify({
    picture: `${SCENE} Version ${n}.` }));
  let step = '';
  // the loop's own stand-in answers its steps; its hold is off in a test
  const loop = stepAsk(async (q) => ({ text: t.maker(q.task) }), 'social');
  const got = await directStep({ config: config(false), brief: {},
    review: 'The cover is dark.', brand: {}, c: 'c', o: 'o', id: 'p1',
    talks: [],
    w: { picture: SCENE, design: { copy: { en: { headline: 'A' } } } },
    door: async (name, role, c, o, run) => {
      step = name.replace('social-talk-', '');
      return run();
    },
    ask: async (q) => (q.channel === 'direction' && !q.system
      ? { text: t.say(step, q.task) } : loop(q)) });
  t.check(got, (r) => Number(/Version (\d+)/.exec(r.picture)[1]));
}

async function lock(stands) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lock-'));
  try {
    const at = path.join(dir, 'people', '0123456789ab');
    fs.mkdirSync(path.dirname(at), { recursive: true });
    fs.writeFileSync(`${at}.png`, 'picture');
    fs.writeFileSync(`${at}.json`, '{"verdict":{"believed":true}}');
    const t = talk(stands, (n) => JSON.stringify({ head: { n },
      person: {} }));
    const got = await lockStep({ w: { design: {} }, dir, model: 'm',
      take: '0123456789ab', talks: [],
      ask: async (q) => ({ text: t.maker(q.task) }),
      say: async (role, step, task) => t.say(step, task) });
    t.check(got);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

for (const [name, run] of [['the reading of a comment', reading],
  ['the campaign directions', campaign], ['the monitor screens', screens],
  ['the directed scenes', scenes], ['the locked person', lock]]) {
  test(`${name}: a ruling that stands goes on`, () => run(true));
  test(`${name}: a ruling that does not stand is acted on`,
    () => run(false));
}
