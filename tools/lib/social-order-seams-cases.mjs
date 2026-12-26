// Runs the seat cases of tools/social-order-seams.test.mjs under tsx
// (the seams import TypeScript) and prints the counts as JSON.
import { SEAT_YES } from './seat-yes.mjs';
import { standInTalk } from './social-talk-standin.mjs';
import { standInArabic } from './social-arabic.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { socialSeams } from './social-approved-seams.mjs';
import { standInPng } from './social-pictures.mjs';

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'seams-'));
const AR = /[\u0600-\u06FF]/;
// no model and no picture maker is ever reached from a test
const pictures = async () => ({ bytes: standInPng(), standIn: true });
const post = { kind: 'post', platform: 'instagram', day: '2026-12-28',
  hashtags: ['#bakery', '#Dubai', '#KestrelBakery'],
  picture: 'Loaves on marble in morning light',
  caption: { en: 'We bring freshly baked goodness your way.',
    ar: 'نخبز لكم كل صباح.' } };

function run({ failFirst }) {
  const calls = { seat: [], repair: 0 };
  let judged = 0;
  const agents = {
    write: async () => [post],
    seat: async (_b, p, who) => { calls.seat.push(who); judged++;
      return failFirst && judged === 1 && !p.caption.en.includes('Bread')
        ? { ok: false, reasons: ['it promises delivery'] } : SEAT_YES; },
    repair: async (_b, p) => { calls.repair++;
      return { ...p, caption: { en: 'Bread, ready by 3 pm.',
        ar: p.caption.ar } }; },
    revise: async (_b, p) => p };
  const seams = socialSeams({ talkAsk: standInTalk, pictures,
  arabicGate: standInArabic,
  agents, base, platform: 'instagram',
    jobsRoot: path.join(base, 'jobs'), job: (o) => `INT-social-${o}`,
    briefOf: async () => ({ languages: ['en', 'ar'],
    business: 'K', sector: 'bakery', offer: 'bread ready by 3 pm',
      goals: 'orders', tone: 'warm' }) });
  return { seams, calls };
}

const out = {};
for (const [name, failFirst] of [['clean', false], ['returned', true]]) {
  const { seams, calls } = run({ failFirst });
  const set = await seams.makeSet('c', 'o-' + name, 1,
    '2026-12-21T08:00:00Z');
  const a = await seams.senior('c', 'o-' + name, set.pieces[0]);
  out[name] = { seatCalls: calls.seat.length, repairs: calls.repair,
    seats: [...new Set(calls.seat)], ok: a.ok,
    en: a.piece?.caption.en, arOk: AR.test(a.piece?.caption.ar ?? '') };
}
// planted: a caption that breaks the brand term never leaves the writer
const bad = { ...post, caption: { en: 'Posts by MubinFlow today.',
  ar: post.caption.ar } };
const gated = {};
for (const [name, agents] of [['write', { write: async () => [bad] }],
  ['repair', { repair: async () => bad }],
  ['revise', { revise: async () => bad }]]) {
  const seams = socialSeams({ talkAsk: standInTalk, pictures,
  arabicGate: standInArabic,
  agents: { seat: async () => SEAT_YES,
    ...agents }, base, platform: 'instagram',
  jobsRoot: path.join(base, 'jobs'), job: (o) => `INT-social-${o}`,
  briefOf: async () => ({ languages: ['en', 'ar'],
    business: 'K', sector: 'bakery', offer: 'bread ready by 3 pm',
    goals: 'orders', tone: 'warm' }) });
  const id = `o-g-${name}`;
  const ok = await seams.makeSet('c', id, 1, '2026-12-21T08:00:00Z')
    .catch(() => null);
  if (name === 'write') { gated.write = ok.ok === false
    && /4sv/.test(ok.message); continue; }
  const base1 = (await (socialSeams({ talkAsk: standInTalk, pictures,
  arabicGate: standInArabic,
  agents: { write: async () => [post],
    seat: async () => SEAT_YES }, base, platform: 'instagram',
  jobsRoot: path.join(base, 'jobs'), job: (o) => `INT-social-${o}`,
  briefOf: async () => ({ languages: ['en', 'ar'],
    business: 'K', sector: 'bakery', offer: 'bread ready by 3 pm',
    goals: 'o',
    tone: 'w' }) })).makeSet('c', id, 1, '2026-12-21T08:00:00Z')).pieces[0];
  gated[name] = await seams[name]('c', id, base1, 'x').then(() => false,
    (e) => /4sv/.test(e.message));
}
out.gated = gated;
// hashtags (on in the production wiring): a banned tag goes back to the
// writer; a writer that never fixes it stops the order
{
  const tags = { ...post, hashtags: ['#followforfollow'] };
  let fixed = 0;
  const mk = (repair) => socialSeams({ talkAsk: standInTalk, pictures,
  arabicGate: standInArabic,
  agents: { write: async () => [tags],
    seat: async () => SEAT_YES, repair }, base, hashtags: true,
  platform: 'instagram', jobsRoot: path.join(base, 'jobs'),
  job: (o) => `INT-social-${o}`, briefOf: async () => ({
    languages: ['en', 'ar'], business: 'K',
    sector: 'bakery', offer: 'bread ready by 3 pm', goals: 'orders',
    tone: 'warm' }) });
  const good = await mk(async (_b, p, why) => { fixed++;
    return { ...p, hashtags: ['#bakery', '#UAE'] }; })
    .makeSet('c', 'o-h1', 1, '2026-12-21T08:00:00Z');
  const bad = await mk(async (_b, p) => p)
    .makeSet('c', 'o-h2', 1, '2026-12-21T08:00:00Z');
  out.hashtags = { fixed, ok: good.ok, tags: good.pieces?.[0]?.hashtags,
    refused: bad.ok === false && /hashtags/.test(bad.message) };
}
console.log(JSON.stringify(out));
