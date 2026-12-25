// Cases of tools/social-return.test.mjs, run under tsx: a post the
// creative director returns, through the real seams and the real
// drawing, with stand-in writer, seat and designer (no paid call).
import { SEAT_YES } from './seat-yes.mjs';
import { standInTalk } from './social-talk-standin.mjs';
import './ts-load.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { socialSeams } from './social-approved-seams.mjs';
import { standInDoc } from './social-layout-standin.mjs';
import { standInPng } from './social-pictures.mjs';

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'return-'));
const post = { kind: 'post', platform: 'instagram', day: '2026-12-28',
  hashtags: ['#bakery'], picture: 'Loaves on marble in morning light',
  design: { copy: { en: { headline: 'Bread by three' } } },
  caption: { en: 'Fresh bread by 3 pm.' } };
const good = JSON.stringify(standInDoc(1));
const why = 'the headline is too small to stop a thumb';

function rig(order) {
  const log = { tasks: [], seats: 0, pictures: 0, answers: [good] };
  const agents = { write: async () => [post],
    seat: async () => (++log.seats === 1 ? { ok: false, reasons: [why] }
      : SEAT_YES),
    repair: async (_b, p) => ({ ...p, ...log.change, design: {
      copy: { en: { headline: 'Warm bread by three' } } } }),
    revise: async (_b, p) => p };
  const seams = socialSeams({ talkAsk: standInTalk, agents, base,
    platform: 'instagram',
    jobsRoot: path.join(base, 'jobs'), job: (o) => `INT-social-${o}`,
    pictures: async () => { log.pictures++;
      return { bytes: standInPng(512), standIn: false }; },
    designer: async (a) => { log.tasks.push(a.task);
      return log.answers.length > 1 ? log.answers.shift()
        : log.answers[0]; },
    briefOf: async () => ({ languages: ['en'], business: 'K',
  offer: 'from 7 am to 3 pm',
      sector: 'bakery', goals: 'orders', tone: 'warm' }) });
  const make = () => seams.makeSet('c', order, 1, '2026-12-21T08:00:00Z');
  return { log, seams, make };
}

const out = {};
{
  const { log, seams, make } = rig('o-notes');
  const set = await make();
  const r = await seams.senior('c', 'o-notes', set.pieces[0]);
  out.notes = { made: set.ok, ok: r.ok, designs: log.tasks.length,
    told: log.tasks.at(-1).includes(why), stood: /as it stood/.test(
      log.tasks.at(-1)), pictures: log.pictures };
}
{ // the new design is refused three times: the check stops part-way
  const { log, seams, make } = rig('o-stop');
  const set = await make();
  log.answers = ['no', 'no', 'no', good];
  const stopped = await seams.senior('c', 'o-stop', set.pieces[0])
    .then(() => '', (e) => e.message);
  const before = log.tasks.length;
  const file = path.join(base, 'pieces/c/o-stop/p1.png');
  const old = fs.readFileSync(file).toString('base64');
  const r = await seams.senior('c', 'o-stop', set.pieces[0]);
  out.stop = { stopped: /was not drawn/.test(stopped), ok: r.ok,
    again: log.tasks.length - before,
    redrawn: fs.readFileSync(file).toString('base64') !== old };
}
{
  const { log, seams, make } = rig('o-picture');
  const set = await make();
  log.change = { picture: 'One loaf on dark slate, low side light' };
  await seams.senior('c', 'o-picture', set.pieces[0]);
  out.picture = { pictures: log.pictures };
}
console.log(JSON.stringify(out));
