// One road of each family, driven to a take-back: the prompt its manager
// seat really gets (what the model door makes of it) holds the question and
// its reply shape.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { replyTalk } from './lib/chat-talk.mjs';
import { config } from './lib/gen-loop-testkit.mjs';
import { had, ruled, tookIt } from './lib/had-testkit.mjs';
import { pageTalk } from './lib/page-review-talk.mjs';
import { pairTalk } from './lib/pair-talk.mjs';
import { ruledTask } from './lib/ruling-case.mjs';
import { settleScript } from './lib/social-film-talk.mjs';
import { received } from './lib/talk-seat.mjs';

/** One seat for every move: a side asks once, the manager says it stands,
 * and is then asked the take-back. `seen`: what that asking really sent. */
function seat(seen) {
  let asked = 0;
  let rules = 0;
  return (text) => {
    const sent = ruledTask(text);
    if (process.env.P) console.log('P', text.slice(0, 80).replace(/\n/g, ' '));
    if (sent.includes('"takeBack"')) {
      seen.push(sent);
      return tookIt('I take it back.');
    }
    if (text.includes('"stands"')) {
      return ruled('Say the hour.', rules++ > 0);
    }
    if (text.includes('"confirmed"')) {
      return asked++ ? had('I have it.')
        : '{"confirmed":false,"words":"Which hour?"}';
    }
    return '{"settled":false,"words":"No hour."}';
  };
}
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'roads-'));

const shot = (more) => ({ seconds: 3, motif: true, still: 's', words: '',
  happens: 'Bread comes out', heard: 'An oven door', text: '', screen: '',
  ...more });
const script = (caption) => ({ caption, motif: 'an empty tray',
  person: { who: 'a cafe owner', sex: 'man', age: 45 },
  shots: [shot(), shot(), shot(), shot(), shot({ motif: false }),
    shot({ motif: false }), shot({ motif: false, seconds: 4,
      text: 'At 6. Kestrel Bakery. Order a tasting' })] });
const said = (say) => [{ say, source: 'test' }];
const brief = { business: 'Kestrel Bakery', offer: 'Bread for cafes',
  positioning: { buyer: { say: 'A cafe owner in Sharjah', source: 'test' },
    today: said('Bread is fetched at dawn'),
    cost: said('A cafe opens late'), difference: said('At the door by 6') },
  mustNotSay: ['Any price'], facts: { offers: [{ source: 'their site',
    say: 'Loaves are delivered by 6 each morning. Order a tasting box' }] } };

// the buyer's reading of a script, in its fixed shape
const READ = { myBusiness: true, clearInThree: true, coverShows: true,
  offerClear: true, wantsMore: true, stronger: true, memorable: true,
  drama: false, standIns: [], repeats: [], silly: [], offered: 'bread',
  differs: 'it is at the door' };

// by default the buyer takes only the script made on the ruling
const onRuled = (task) => (task.includes('Loaves at 6.') ? READ
  : { ...READ, offerClear: false });


const ROADS = {
  documents: (say) => received([], { prefix: 'doc/x', channel: 'direction',
    maker: 'copywriter', director: 'creative-director',
    material: () => 'the draft', redo: async () => {}, handlesHeld: true,
    say: async (_role, _step, task) => say(task) }),
  // the judge and the reviewer rule on a later version: one a run
  pictures: (say, n, dir) => {
    const file = path.join(dir, 'pair.json');
    if (!n) fs.writeFileSync(file, '{}');
    return pairTalk(file, { brief: 'b', piece: 'p', round: n + 1,
      version: `v${n}`, outcome: 'lose', falls: [],
      reasons: { verdict: [`Flat ${n}.`] } },
    { maker: 'logo-designer',
      say: async (_who, o) => say(`${o.system}\n${o.task}`) });
  },
  film: (say) => {
    const got = { script: script('Bread by 6.'), base: '',
      reading: { myBusiness: false } };
    return settleScript({ got, brief, save: () => {},
      write: async () => JSON.stringify(script('Bread by 6.')),
      ask: async (q) => (q.task.includes('<post>')
        ? { text: JSON.stringify({ ...READ, offerClear: false }) }
        : { text: say(`${q.system}\n${q.task}`) }) });
  },
  website: (say, n, dir) => {
    fs.mkdirSync(path.join(dir, 'b'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'b', 'index.html'), `<h1>${n}</h1>`);
    const file = path.join(dir, 'order.json');
    if (!n) {
      fs.writeFileSync(file, JSON.stringify({ records: [
        { artifact: 'website-build', buildDir: 'b' }] }));
    }
    return pageTalk({ file, jobNumber: 'J1' }, { outcome: 'return',
      returns: ['thin'], words: 'thin' },
    async (_role, q) => ({ text: say(`${q.system}\n${q.task}`) }));
  },
  chat: (say) => {
    const ctx = { dir: temp(), job: 'j', role: 'account-manager' };
    return replyTalk({ ctx, cfg: config(false), points: [{ what: 'short' }],
      book: { talks: [], save: () => {} }, words: 'Shorter.', reply: 'x',
      say: async (_who, _model, system, task) => say(`${system}\n${task}`),
      adjust: async () => ({ words: 'Cut.', text: 'short' }) });
  },
};

for (const [family, road] of Object.entries(ROADS)) {
  test(`${family}: the manager's prompt holds the take-back question`,
    async () => {
      const seen = [];
      // the road may hold or stop afterwards: the prompt is what is proven
      const say = seat(seen);
      const dir = temp();
      let failed;
      for (let n = 0; n < 8 && !seen.length; n += 1) {
        await road(say, n, dir)?.catch?.((e) => { failed = e; });
      }
      assert.ok(seen.length, `never asked: ${failed?.message}`);
      assert.ok(seen[0].includes('the question now put to you'));
      assert.ok(seen[0].includes('Which hour?'));
    });
}
