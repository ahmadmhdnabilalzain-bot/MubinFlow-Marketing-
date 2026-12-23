// One order that reads its words first, walked through:
// an edit and a comment on a post's words, a lost picture, a refusal
// part-way, and a new set after it. The real job, records on disk, wiring,
// seams and refuse tool; every model and picture a stand-in.
import './ts-load.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { rig } from './social-held-walk.mjs';
const at = (p) => import(new URL(`../../packages/worker-service/src/${p}`,
  import.meta.url).href);
const { socialOrderJobs } = await at('social-order.ts');
const { JOBS } = await at('jobs-table.ts');
const { fileRecords } = await at('records.ts');
const S = await at('social-order-store.ts');
const { testPayment } = await import('./social-order-pay.mjs');

const C = 'palm-laundry';
const BRIEF = { business: 'Palm Laundry', sector: 'laundry in Ajman',
  goals: 'weekly pick-ups', tone: 'plain', days: [] };
const post = (n, text, idea) => ({ kind: 'post', platform: 'instagram',
  day: `2026-12-2${n}`, picture: `Folded linen, view ${n}`,
  hashtags: ['#UAE', '#Laundry', '#PalmLaundry'], caption: { en: text },
  campaign: { idea } });
const FIRST = [post(6, 'We collect your washing every Monday morning.',
  'The week starts with a basket at your door'),
post(8, 'We return every shirt pressed and on a hanger.',
  'Ironing is the evening you get back')];
const NEW = [post(6, 'Towels come home soft, folded and counted.',
  'Nothing goes missing between your home and ours'),
post(8, 'Book one collection and see how we work.',
  'A first basket is how trust begins')];

// the stand-in writer does what it was asked, as a model would
const revise = async (_b, old, asked) => {
  const typed = /^Caption \(en\): (.*)$/m.exec(asked)?.[1];
  return { ...old, caption: { en: typed
    ?? 'We collect your washing on Monday, before nine.' } };
};

const tool = (...a) => spawnSync(process.execPath, ['--import', 'tsx',
  path.join(import.meta.dirname, '..', 'social-refuse-set.mjs'), ...a],
{ encoding: 'utf8' });

async function open(records, order, now) {
  await S.openSocialOrder(records, { client: C, order,
    business: BRIEF.business, count: 2, regulated: false,
    wordsFirst: true });
  await S.confirmSocialBrief(records, C, order, BRIEF);
  await S.markSocialPaid(records, C, order, testPayment({ client: C,
    order, amount: 30000, id: order, nowMs: now }));
}

export async function walkGuards(say = () => {}) {
  const written = structuredClone(FIRST);
  const r = await rig(BRIEF, written, undefined,
    { store: fileRecords, revise });
  const row = JOBS.find((j) => j.id === 'social-order');
  let now = Date.parse('2026-12-23T06:00:00Z');
  const base = path.join(r.work, 'base');
  const tick = async (hours = 1) => { now += hours * 3_600_000;
    await socialOrderJobs(r.env, row, C,
      new Date(now).toISOString(), 'Asia/Dubai');
  };
  const seen = async (title, order = 'o-held') => {
    const rec = await r.records.get('social-order', `${C}/${order}`);
    const count = (n) => r.fakes.log.filter((x) => x.call === n).length;
    const got = { pieces: structuredClone(rec.pieces),
      delivered: Boolean(rec.delivered), closed: Boolean(rec.closed),
      pictures: count('picture'), writes: count('write') };
    say(`-- ${title}`);
    for (const p of got.pieces) say(`${p.id}: ${p.status}, check ${
      p.check}, words ${p.scripting?.status ?? 'none'} (writing ${
      p.scripting?.edits ?? 0}), files ${p.files.join(' ') || 'none'}; `
      + `caption: ${p.caption.en ?? ''}`);
    say(`pictures ${got.pictures}; delivered ${got.delivered}; closed ${
      got.closed}`);
    return got;
  };
  const act = async (piece, kind, more = {}, order = 'o-held') => {
    await S.recordSocialAct(r.records, C, order, { piece, kind, ...more });
    await tick();
  };
  const out = {};
  await open(r.records, 'o-held', now);
  await tick();
  // a day's wait for the buyer's details, then it writes with what it has
  await tick(25);
  out.made = await seen('words made, no picture');
  const typed = out.made.pieces[0].scripting.text.en.replace(
    'every Monday morning', 'each Sunday evening');
  await act('p1', 'script-edit', { text: typed, edits: 0 });
  out.edited = await seen('the client edits the words of p1');
  await act('p2', 'comment', { text: 'say when you come' });
  out.commented = await seen('a comment on the words of p2');
  await act('p2', 'script-approve', { edits: 0 });
  out.stale = await seen('p2 approved from the old screen');
  await act('p2', 'script-approve', { edits: 1 });
  out.approved = await seen('p2 approved as it reads now');
  fs.rmSync(path.join(base, 'pieces', C, 'o-held', 'p1.png'));
  await tick();
  out.lost = await seen('the picture of p1 is lost');
  await act('p2', 'approve');
  await tick(25);
  out.back = await seen('a day later: p1 drawn again, p2 approved');
  const done = tool(C, 'o-held', base, path.join(r.work, 'jobs'),
    path.join(r.work, 'records'));
  if (done.status !== 0) throw new Error(done.stderr);
  say(done.stdout.trim());
  await tick(200);
  out.refused = await seen('a week after the refusal');
  await open(r.records, 'o-again', now);
  await tick();
  await tick(25);
  out.again = await seen('a new order, the writer sends the same words',
    'o-again');
  written.splice(0, 2, ...structuredClone(NEW));
  await open(r.records, 'o-new', now);
  await tick();
  await tick(25);
  out.fresh = await seen('a new order, new words', 'o-new');
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await walkGuards(console.log);
}
