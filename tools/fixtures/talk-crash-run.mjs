// One channel of each kind of talk file, run in a process that may stop
// for real. `node --import tsx talk-crash-run.mjs <kind> <dir> <stop>`:
// the seat call named `stop` exits the process before it answers. Every
// seat call is logged to <dir>/calls.log. No model is called.
import fs from 'node:fs';
import path from 'node:path';

const [, , KIND, DIR, STOP] = process.argv;
const paid = (name) => {
  if (name === STOP) process.exit(9);
  fs.appendFileSync(path.join(DIR, 'calls.log'), `${name}\n`);
};
const at = (...p) => path.join(DIR, ...p);
const verdict = (settled) => ({ settled,
  words: settled ? 'Taken: I accept it.' : 'Still open.' });
/** The work as its maker files it: the version that stands. */
const work = () => (fs.existsSync(at('work.txt'))
  ? fs.readFileSync(at('work.txt'), 'utf8') : 'v1');

async function record() {
  const { settleWishes } = await import('../lib/wish-checks.mjs');
  const { heldFile } = await import('../lib/talk-say.mjs');
  await settleWishes({ t: 'bad' }, { id: 'w/1',
    held: heldFile(at('talks', 'wish.json')),
    say: async (seat, system) => {
      if (system.includes('did not agree')) throw new Error('no ruling is due');
      if (!system.includes('Confirm or not')) return 'I mended it.';
      return JSON.stringify(verdict(true));
    },
    check: async (p) => {
      if (p.t !== 'bad') paid('confirm');
      return p.t === 'good' ? [] : ['still wrong'];
    },
    mend: async (p) => {
      paid(p.t === 'bad' ? 'first' : 'answer');
      return { t: p.t === 'bad' ? 'mid' : 'good' };
    } });
}

async function judge() {
  const { judgeTalk, talksAt } = await import('../lib/judge-talk.mjs');
  const { talks, save } = talksAt(at('talks', 'judge.json'));
  await judgeTalk(talks, { base: 'j/1', channel: 'pair-judge',
    opener: 'creative-director', answerer: 'copywriter', about: 'words',
    save, up: {},
    look: async () => {
      paid(work() === 'v1' ? 'open' : 'confirm');
      return verdict(work() === 'v2');
    },
    remake: async () => {
      paid('answer');
      fs.writeFileSync(at('work.txt'), 'v2');
    } });
}

const ORDER = { orderId: 'O-1', talks: [] };

async function order() {
  const { reviewTalk, composedTalk } = await import('../lib/picture-talk.mjs');
  const file = at('order.json');
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify(ORDER));
    await reviewTalk({ file, step: 'hero', made: { role: 'graphic-designer' } },
      { version: 'aaaa', ok: false, points: ['the hands are wrong'] });
  }
  const ask = async ({ task }) => {
    const first = task.includes('You asked for changes');
    paid(first ? 'confirm' : 'answer');
    const settled = fs.readFileSync(at('calls.log'), 'utf8')
      .includes('answer');
    return { text: first ? JSON.stringify(verdict(settled))
      : 'It is composed without it.' };
  };
  await composedTalk({ file, step: 'hero', made: { role: 'graphic-designer' },
    jobNumber: 'INT-crash', deps: { ask, jobsRoot: DIR } });
}

const P = { buyer: { say: 'The owner of a UAE florist', source: 'test' },
  today: [{ say: 'Orders sit in a phone', source: 'test' }],
  cost: [{ say: 'A wedding date is missed', source: 'test' }],
  difference: [{ say: 'One book for orders', source: 'test' }] };
const ideas = (tag) => ({ ideas: [1, 2, 3, 4].map((n) => ({
  line: `${tag} line ${n}`, scene: `Scene ${n}`, contrast: 'two books',
  difference: P.difference[0].say,
  opens: { who: 'buyer', at: 'workplace' } })) });

async function idea() {
  const { ideaChooser } = await import('../lib/social-ideas-first.mjs');
  const { fileTalks } = await import('../lib/talk-seat.mjs');
  const ask = async ({ task }) => {
    if (task.includes('<ideas>')) {
      paid(task.includes('again line') ? 'confirm' : 'open');
      return { text: JSON.stringify(task.includes('again line')
        ? { pick: 1, why: 'true' } : { pick: 0, why: 'stale' }) };
    }
    const again = task.includes('took none');
    paid(again ? 'answer' : 'first');
    return { text: JSON.stringify(ideas(again ? 'again' : 'first')) };
  };
  const line = await ideaChooser(ask)({ brief: { positioning: P },
    door: (_s, _r, fn) => fn(), ...fileTalks(at('talks', 'ideas.json')) });
  fs.writeFileSync(at('out.txt'), line);
}

async function loop() {
  const { generate } = await import('../lib/gen-loop.mjs');
  const kit = await import('../lib/gen-loop-testkit.mjs');
  const { withUsage } = await import('../lib/usage.mjs');
  let mends = 0;
  const log = fs.existsSync(at('calls.log'))
    ? fs.readFileSync(at('calls.log'), 'utf8') : '';
  const said = (name, text) => () => {
    paid(name);
    return text;
  };
  const model = kit.fakeModel({
    draft: said('draft', 'draft v1'),
    review: said('review', JSON.stringify({ adjustments: [{ what: 'cut',
      where: 'line 1', rule: 'logo-bans' }], checked: kit.SEG.map((s) =>
      ({ segment: s.id, reason: 'read' })) })),
    adjust: () => {
      mends += 1;
      paid(mends === 1 && !log.includes('adjust') ? 'adjust' : 'answer');
      return JSON.stringify({ outcomes: [{ index: 0, status: 'applied' }],
        text: 'draft v2' });
    },
    confirm: () => {
      paid('confirm');
      const done = fs.readFileSync(at('calls.log'), 'utf8')
        .includes('answer');
      return JSON.stringify(verdict(done));
    } });
  const got = await withUsage({ job: 'INT-crash', step: 'line',
    role: 'copywriter', service: 'website', root: DIR },
  () => generate(kit.job(),
    { config: kit.config(false), model, render: kit.fakeRender() }));
  fs.writeFileSync(at('out.txt'), got.content);
}

async function open() {
  const { openTalkWorld } = await import('../lib/open-talk-testkit.mjs');
  const world = openTalkWorld(DIR);
  await world.run(({ agent, task }) => {
    if (agent !== 'copywriter') {
      paid('answer');
      return 'Say it warmly.';
    }
    if (/has answered/.test(task)) {
      paid('confirm');
      return 'SETTLED: I write it warmly.\nThe hero line.';
    }
    const asked = fs.existsSync(at('calls.log'));
    paid(asked ? 'work' : 'question');
    return asked ? 'The hero line.' : JSON.stringify({ ask: {
      to: 'creative-director', question: 'Which tone?' } });
  });
}

const KINDS = { record, judge, order, idea, loop, open };
if (KIND) await KINDS[KIND]();
