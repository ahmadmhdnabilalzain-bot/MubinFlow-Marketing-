// Runs the cases of tools/social-carousel.test.mjs under tsx: the real
// seams and templates, a scripted writer and a made picture (nothing is
// spent). `proof` draws with families on hold: a studio proof only.
import { SEAT_YES } from './seat-yes.mjs';
import { standInArabic } from './social-arabic.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { socialSeams } from './social-order-seams.mjs';
import { standInPng } from './social-pictures.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'car-'));
const frame = (en, ar) => ({ en: { headline: en }, ar: { headline: ar } });
const SLIDES = [frame('You say what you sell', 'تقول ماذا تبيع'),
  frame('We make it', 'نحن نصنعه'),
  frame('You approve it', 'وأنت توافق')];
const carousel = (design) => ({ kind: 'carousel', platform: 'instagram',
  day: '2026-12-29', picture: 'A desk in morning light',
  caption: { en: 'One team.', ar: 'فريق واحد.' }, ...(design
    ? { design } : {}) });
const good = { family: 'monolith', slides: SLIDES,
  copy: { en: { headline: 'One team' }, ar: { headline: 'فريق واحد' } } };
const month = { count: 4, firstDay: '2026-12-28',
  mix: { static: 1, carousel: 1, motion: 1, cinematic: 1 } };

async function run(name, design, { proof = true, repair,
  languages = ['en', 'ar'] } = {}) {
  const base = path.join(tmp, name), why = [];
  const agents = { write: async () => [carousel(design)],
    repair: async (_b, p, reasons) => { why.push(reasons);
      return repair ? carousel(repair) : p; },
    seat: async () => SEAT_YES, revise: async (_b, p) => p };
  const seams = socialSeams({ arabicGate: standInArabic,
  agents, base, platform: 'instagram', proof,
    jobsRoot: path.join(base, 'jobs'), job: `INT-social-${name}`,
    briefOf: async () => ({ languages,
      business: 'Studio',
  offer: 'from 7 am to 3 pm', sector: 'services',
      goals: 'be known', tone: 'calm' }),
    pictures: async () => ({ bytes: standInPng(540), standIn: false }) });
  const got = await seams.makeNext('c', 'o', 1,
    '2026-12-22T08:00:00Z', [], month);
  const dir = path.join(base, 'pieces', 'c', 'o');
  return { got, why, files: fs.existsSync(dir) ? fs.readdirSync(dir) : [] };
}

const long = { ...good, slides: [SLIDES[0],
  frame('x '.repeat(40), 'ا'), SLIDES[2]] };
console.log(JSON.stringify({
  good: await run('good', good),
  held: await run('held', good, { proof: false }),
  none: await run('none', undefined),
  one: await run('one', { ...good, slides: [SLIDES[0]] },
    { languages: ['en'] }),
  oneBoth: await run('oneBoth', { ...good, slides: [SLIDES[0]] }),
  bare: await run('bare', { family: good.family, copy: good.copy }),
  long: await run('long', long, { repair: good }),
}));
