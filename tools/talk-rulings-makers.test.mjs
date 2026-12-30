// A ruling that does not stand reaches the maker, and a maker that
// cannot carry it out holds the work (LEDGER 5df, 5dg). Real functions,
// stand-in seats that never agree.
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { had, ruled, jobTalks } from './lib/had-testkit.mjs';
import { ideaChooser } from './lib/social-ideas-first.mjs';
import { settleScript } from './lib/social-film-talk.mjs';
import { settleWishes, wishFaults } from './lib/wish-checks.mjs';

const WORDS = 'Change the second one before anything else.';
const boss = (text) => (text.includes('did not agree') ? ruled(WORDS, false)
  : text.includes('you have this ruling') ? had('I have it.') : null);

const P = { buyer: { say: 'b' }, today: [{ say: 't' }],
  cost: [{ say: 'c' }], difference: [{ say: 'd' }] };
const idea = (n, tag = 'Line') => ({ line: `${tag} ${n}`, scene: `Scene ${n}`,
  contrast: 'three books, one', difference: 'd',
  opens: { who: 'buyer', at: 'workplace' } });

test('the ruling reaches the writer of the ideas', async () => {
  const tasks = [];
  await ideaChooser(async (c) => {
    const answer = boss(c.task);
    if (answer) return { text: answer };
    if (c.task.includes('Confirm or not')) {
      return { text: '{"settled":true,"words":"That is the change."}' };
    }
    // the buyer takes none until the writer brings ideas on the ruling
    if (c.task.includes('<ideas>')) {
      const pick = c.task.includes('Ruled ') ? 1 : 0;
      return { text: `{"pick":${pick},"why":"w"}` };
    }
    tasks.push(c.task);
    const tag = c.task.includes(WORDS) ? 'Ruled' : 'Line';
    return { text: JSON.stringify({ ideas: [1, 2, 3, 4]
      .map((n) => idea(n, tag)) }) };
  })({ talks: jobTalks(), brief: { positioning: P },
      door: (_s, _r, fn) => fn() });
  assert.ok(tasks.some((t) => t.includes(WORDS)), 'the writer never saw it');
});

const reading = { myBusiness: false, clearInThree: true, coverShows: true,
  offerClear: true, wantsMore: true, stronger: false, memorable: true,
  drama: false, standIns: [], repeats: [], silly: [], offered: 'x',
  differs: 'fresh' };
const shot = (more) => ({ seconds: 3, motif: true, still: 's', words: '',
  happens: 'Bread comes out', heard: 'An oven door', text: '', screen: '',
  action: 'bread', hour: '6', place: 'a cafe', sound: 'oven', ...more });
const SCRIPT = { caption: 'Bread by 6.', motif: 'an empty tray',
  person: { who: 'a cafe owner', sex: 'man', age: 45 },
  shots: [shot(), shot(), shot(), shot(), shot({ motif: false }),
    shot({ motif: false }), shot({ motif: false, seconds: 4,
      text: 'At 6. Kestrel Bakery. Order a tasting' })] };
const BRIEF = { business: 'Kestrel Bakery', offer: 'Bread for cafes',
  positioning: P, facts: { offers: [{ source: 'their site',
    say: 'Loaves are delivered by 6. Order a tasting box' }] } };

async function film(write) {
  const got = { script: SCRIPT, base: '', reading,
    talks: jobTalks() };
  await settleScript({ got, brief: BRIEF, write,
    // the director's own reading is a verdict; the buyer's is the reading
    ask: async (c) => ({ text: boss(c.task)
      ?? (c.task.includes('Confirm or not')
        ? '{"settled":false,"words":"The offer is unclear."}'
        : JSON.stringify(reading)) }) });
  return got;
}

test('the film ruling reaches the writer of the script', async () => {
  const tasks = [];
  await film(async (task) => {
    tasks.push(task);
    return JSON.stringify(SCRIPT);
  });
  assert.ok(tasks.at(-1).includes(WORDS), 'the writer never saw it');
});

test('a film mend that breaks a rule on a ruling holds', async () => {
  let n = 0;
  await assert.rejects(film(async () => {
    n += 1;
    return JSON.stringify(n > 2 ? { ...SCRIPT, shots: [] } : SCRIPT);
  }), /film-script ruling/);
});

test('the wish writer hears the ruling and the breach', async () => {
  const asked = [];
  const wish = { say: 'Never use see.', ban: ['see'] };
  await settleWishes({ caption: 'Come and see it' }, { id: 'o1/w', held: {},
    check: (w) => wishFaults([wish], w),
    // the director takes the piece once it is mended
    say: async (seat, system, task) => (asked.length > 3
      && system.includes('Confirm or not')
      ? '{"settled":true,"words":"I take it."}' : boss(`${system}${task}`))
      ?? (system.includes('Rule on') ? ruled(WORDS, false)
        : JSON.stringify({ settled: false, words: 'Not yet.' })),
    mend: async (was, why) => {
      asked.push(why.join('; '));
      return { caption: asked.length > 3 ? 'Come and try it'
        : 'Come and see it' };
    } });
  assert.match(asked.at(-1), new RegExp(WORDS));
  assert.match(asked.at(-1), /see/);
});
