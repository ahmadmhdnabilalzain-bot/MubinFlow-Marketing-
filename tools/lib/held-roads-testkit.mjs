// Every road that files a held row, driven by its own code with stand-in
// seats: `hold()` runs it into a hold, `close()` lets the same work close
// well, `rows()` reads what is filed on disk (held-row-closes.test.mjs).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { decideOnOrder, agentsOf } from './approval-gate.mjs';
import { loadApprovals } from './approvals.mjs';
import { barTalk } from './film-bar-talk.mjs';
import { holdRuled } from './floor-hold.mjs';
import { heldTalk } from './held-testkit.mjs';
import { had, ruled } from './had-testkit.mjs';
import { mediaTalk } from './media-talk.mjs';
import { pageHeld, pageTalk } from './page-review-talk.mjs';
import { peopleTalks } from './people-talk.mjs';
import { settledSaid } from './site-testkit.mjs';
import { repairField } from '../site-field-repair.mjs';
import { writerGate } from './arabic-talk.mjs';
import { talkShelf } from './talk-shelf.mjs';

const ROOT = new URL('../..', import.meta.url).pathname;
export const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'road-'));
export const rowsAt = (file) => {
  if (!fs.existsSync(file)) return [];
  const v = JSON.parse(fs.readFileSync(file, 'utf8'));
  return (Array.isArray(v) ? v : v.approvals ?? [])
    .filter((r) => r.kind === 'held');
};
export const put = (file, v) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, typeof v === 'string' ? v : JSON.stringify(v));
  return file;
};

function decision() {
  const order = { jobNumber: 'J1' };
  const matrix = loadApprovals(ROOT);
  const go = (verdict) => decideOnOrder(order, 'website-concept', { matrix,
    agents: agentsOf(ROOT), ask: async () => verdict });
  return { hold: () => go({ verdict: 'return', reasons: [' '] }),
    close: () => go({ verdict: 'approve', reasons: ['it holds'] }),
    rows: () => order.approvals.filter((r) => r.kind === 'held') };
}

function floor() {
  const jobs = tmp();
  process.env.MF_JOBS_ROOT = jobs;
  const out = path.join(jobs, 'internal', 'J1', 'floor',
    'logo.verdict.json');
  put(out, {});
  const a = { out, job: 'J1', kind: 'logo', subject: 'the mark' };
  const judge = async (talk) => {
    talkShelf(path.dirname(out)).put(talk);
    holdRuled(a, { id: talk.id });
  };
  // one talk through every step, as the judge's own shelf carries it
  let had;
  const one = async () => structuredClone(had ??= await heldTalk(
    'floor:logo'));
  // asked again and answered: ruled, not yet built on, nothing spent
  return { back: async () => {
      const t = await one();
      await judge({ ...t, turns: t.turns.filter((x) => !x.refusal
        && x.kind !== 'event') });
    },
    stop: async () => judge({ ...await one(),
      stands: false, stopped: { at: 'now' } }),
    hold: async () => judge(await one()),
    // let stand, and the seats said it is taste
    close: async () => judge({ ...await one(),
      stands: true, lifted: true }),
    rows: () => rowsAt(path.join(jobs, 'internal', 'J1', 'people',
      'held.json')) };
}

function media() {
  const dir = tmp();
  const file = path.join(dir, 'a.png');
  const order = put(path.join(dir, 'order.json'), { jobNumber: 'J1' });
  const a = { out: path.join(dir, 'r.md'), job: 'J1', step: 's', order,
    piece: 'item-1',
    role: 'creative-director', maker: 'film-editor', media: [file] };
  let accepts = false;
  let take = 0;
  const say = async (_who, { task }) => {
    if (task.includes('"stands"')) return ruled('Show the shop.', false);
    if (!task.includes('"settled"')) return had('I have it.');
    return JSON.stringify({ settled: accepts, words: 'I have looked.' });
  };
  const run = (returned) => mediaTalk({ a, returned, say,
    text: `Judged.\nVerdict: ${returned ? 'returned' : 'pass'}` });
  const hold = async () => {
    accepts = false;
    put(file, `take ${take += 1}`);
    // until the ruling holds it: an open talk has its row before that
    for (let i = 0; i < 6 && !rowsAt(order).some((r) => r.why
      .includes('ruling')); i += 1) await run(true);
  };
  const close = async () => {
    accepts = true;
    put(file, `take ${take += 1}`);
    await run(true);
  };
  return { hold, close, rows: () => rowsAt(order) };
}

function people() {
  const dir = tmp();
  const talk = peopleTalks({ job: 'J1', dir, ask: async () => {
    throw new Error('no seat is asked here');
  } });
  const key = 'view c1 front';
  return { hold: async () => talk.told({ key, why: 'no take left' }),
    close: () => talk.heard({ key, verdict: { believed: true },
      bytes: 'good' }),
    rows: () => rowsAt(path.join(dir, 'people', 'held.json')) };
}

function filmBar() {
  const dir = tmp();
  let fault = 'the sound is thin';
  const record = { film: 'abc', recut: { ruled: 'done' },
    talks: [{ id: 'film-bar/f1#1',
      channel: 'film-bar', state: 'confirmed', ruler: 'managing-director',
      stands: true, turns: [{ kind: 'ruling', text: 'Keep it.' }] }] };
  const run = () => barTalk({ record, dir, id: 'f1', job: 'J1', shots: [],
    bar: { aspects: [{ id: 'sfx' }] }, fault: () => fault, d: {},
    held: (why) => new Error(why), save: async () => {} });
  return { hold: () => {
    Object.assign(record, { recut: { ruled: 'done' } });
    fault = 'the sound is thin';
    return run();
  }, close: () => {
    record.recut = {};
    fault = '';
    return run();
  },
    rows: () => rowsAt(path.join(dir, 'people', 'held.json')) };
}

function page() {
  const dir = tmp();
  put(path.join(dir, 'docs', 'website-build.json'), {});
  const file = put(path.join(dir, 'order.json'), { jobNumber: 'P-1',
    records: [{ artifact: 'website-build', buildDir: 'build',
      finished: 'a' }] });
  let takes = 0;
  const see = (outcome) => {
    put(path.join(dir, 'build', 'index.html'), `page ${takes += 1}`);
    return pageTalk({ file, jobNumber: 'P-1' }, { outcome,
      returns: outcome === 'pass' ? [] : ['the first screen'],
      ...(outcome === 'pass' ? { met: true } : {}),
      words: 'The first screen.' }, async (_role, q) => ({ text:
      q.step === 'rule' ? ruled('It does not stand.', false)
        : had('I have it.') }));
  };
  const hold = async () => {
    for (let i = 0; i < 6 && !rowsAt(file).length; i += 1) {
      await see('return');
      pageHeld(file, 'P-1');
    }
  };
  return { hold, close: () => see('pass'), rows: () => rowsAt(file) };
}

function field() {
  const dir = tmp();
  const from = { en: '## Old\n\nThe screens show a calendar.',
    ar: '## قديم\n\nتعرض الشاشات تقويمًا.' };
  const copy = put(path.join(dir, 'docs', 'website-copy.json'),
    { envelope: {}, body: { pages: [{ english: from.en,
      arabic: from.ar }] } });
  const file = put(path.join(dir, 'order.json'), { jobNumber: 'J1',
    records: [{ artifact: 'website-copy', files: [copy] }] });
  const text = { en: `## Who plans\n\n${'word '.repeat(25).trim()}`,
    ar: '## من يخطط\n\nمدير تسويق واحد مع تطبيقنا.' };
  let takes = 0;
  let accepts = false;
  const ctx = { order: {}, jobNumber: 'J1',
    cacheDir: path.join(dir, 'cache'),
    seat: async ({ step, task }) => {
      if (step.startsWith('talk-have')) return had('I have it.');
      if (step === 'talk-rule') return ruled('Name who plans.', false);
      if (step !== 'talk-field') {
        return JSON.stringify({ ar: `${text.ar} ${takes}`,
          en: `${text.en} ${'more '.repeat(takes % 9)}`.trim(),
          words: `Draft ${takes}.` });
      }
      const said = JSON.parse(settledSaid(task));
      if (!accepts) Object.assign(said.verdicts[0], { settled: false,
        words: 'Say who plans.' });
      return JSON.stringify(said);
    } };
  const gate = async () => ({ approved: true, models: ['claude-x'] });
  const run = (why) => repairField(file, { name: 'x', why, from,
    never: ['screen'], by: 'gulf-reader', said: 'mend it' }, { ctx, gate })
    .catch((e) => e);
  // one passage a hold, so no ruling is met; a new one at the close
  return { hold: () => { accepts = false; takes += 1;
    return run(`hold ${takes}`); },
  close: () => { accepts = true; takes += 1;
    return run(`close ${takes}`); },
    rows: () => rowsAt(file) };
}

function arabic() {
  const dir = tmp();
  const order = put(path.join(dir, 'order.json'), { jobNumber: 'J1' });
  let answers = false;
  const gate = async (lines) => ({ approved: true,
    lines: lines.map((l) => ({ ...l, ar: `${l.ar} نعم` })) });
  const say = async (_role, move) => {
    if (!answers) throw new Error('the writer did not answer');
    return JSON.stringify(move === 'mend' ? { lines: [] }
      : { settled: true, words: 'It stands.', open: [] });
  };
  let line = 'اسألنا';
  const run = () => writerGate(gate, () => ({ dir, order, job: 'J1', say,
    piece: 'headlines' }))(
    [{ id: 'caption.ar', ar: line }]).catch((e) => e);
  // the writer replaces the words to end a hold: the place stays
  const say2 = () => { line += ' الآن'; return run(); };
  return { hold: () => { answers = false; return say2(); },
    close: () => { answers = true; return say2(); },
    rows: () => rowsAt(order) };
}

export const ROADS = { decision, floor, media, people, filmBar, page, field,
  arabic };
