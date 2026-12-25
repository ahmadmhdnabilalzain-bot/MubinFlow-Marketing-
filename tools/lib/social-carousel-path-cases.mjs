// Runs the cases of tools/social-carousel-paths.test.mjs under tsx: the
// real seams with a scripted writer and a counted picture maker.
import { SEAT_YES } from './seat-yes.mjs';
import { standInArabic } from './social-arabic.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { socialSeams } from './social-order-seams.mjs';
import { standInPng } from './social-pictures.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'carp-'));
const frame = (en, ar) => ({ en: { headline: en }, ar: { headline: ar } });
const good = { family: 'monolith', ...frame('One team', 'فريق واحد'),
  copy: frame('One team', 'فريق واحد'),
  slides: [frame('You say', 'تقول'), frame('We make', 'نصنع')] };
const piece = (kind, design, picture = 'A desk in morning light') => ({
  kind, platform: 'instagram', day: '2026-12-29', picture,
  caption: { en: 'One team.', ar: 'فريق واحد.' },
  ...(design ? { design } : {}) });
const month = { count: 4, firstDay: '2026-12-28',
  mix: { static: 1, carousel: 1, motion: 1, cinematic: 1 } };
const at = '2026-12-22T08:00:00Z';

function rig(name, { proof = true, first, revised, standIn = false }) {
  const base = path.join(tmp, name), paid = [];
  const agents = { write: async () => [first], repair: async (_b, p) => p,
    seat: async () => SEAT_YES, revise: async () => revised };
  const seams = socialSeams({ arabicGate: standInArabic, agents, base,
    platform: 'instagram', proof, jobsRoot: path.join(base, 'jobs'),
    job: `INT-social-${name}`, standIns: false,
    briefOf: async () => ({ languages: ['en', 'ar'],
      business: 'Studio',
  offer: 'from 7 am to 3 pm', sector: 'services',
      goals: 'be known', tone: 'calm' }),
    pictures: async ({ prompt }) => { paid.push(prompt);
      return { bytes: standInPng(540),
        standIn: standIn && paid.length > 1 }; } });
  return { seams, paid };
}
const said = async (fn) => {
  try { const r = await fn(); return r?.ok === false ? r.message : 'made'; }
  catch (e) { return String(e.message); }
};
const out = {};
const bare = rig('next', { first: piece('carousel') });
out.next = { why: await said(() => bare.seams.makeNext('c', 'o', 1, at, [],
  month)), paid: bare.paid.length };
const held = rig('held', { proof: false, first: piece('carousel', good) });
out.held = { why: await said(() => held.seams.makeNext('c', 'o', 1, at, [],
  month)), paid: held.paid.length };
const change = async (name, o) => {
  const r = rig(name, { first: piece('carousel', good), ...o });
  const m = await r.seams.makeNext('c', 'o', 1, at, [], month);
  return { why: await said(() => r.seams.revise('c', 'o', m.piece, 'more')),
    paid: r.paid.length };
};
out.dropped = await change('dropped', {
  revised: piece('carousel', undefined, 'Another desk') });
out.grey = await change('grey', { standIn: true,
  revised: piece('carousel', good, 'Another desk') });
const twice = rig('twice', { first: piece('carousel', good) });
for (let i = 0; i < 2; i++) {
  await twice.seams.makeNext('c', 'o', 1, at, [], month);
}
out.twice = { paid: twice.paid.length };
console.log(JSON.stringify(out));
