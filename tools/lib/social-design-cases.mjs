// Runs the cases of tools/social-design.test.mjs under tsx: a social
// order's seams with the design step, a scripted writer and a made
// picture; prints the findings as JSON. No model call, no fal call.
import { standInArabic } from './social-arabic.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { socialSeams } from './social-approved-seams.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sdc-'));
const art = path.join(tmp, 'art.png');
execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i',
  'testsrc=s=540x675', '-frames:v', '1', art]);
const bytes = fs.readFileSync(art);
const brief = { languages: ['en', 'ar'],
  business: 'Majlis Tea House',
  offer: 'from 7 am to 3 pm', sector: 'cafe, Dubai',
  goals: 'weekday visits', tone: 'warm' };
const copy = { en: { headline: 'Fresh **karak** every ==morning==',
  kicker: 'Dubai', cta: 'Visit us' }, ar: { headline: 'كرك طازج كل صباح',
  kicker: 'دبي', cta: 'زورونا' } };
const post = (design, extra = {}) => ({ kind: 'post', platform:
  'instagram', day: '2026-12-28', picture: 'Karak in a glass on marble',
  caption: { en: 'Karak at 7 am.', ar: 'كرك منذ السابعة.' }, design,
  ...extra });
const FULL = { family: 'poster', shape: '4:5', look: 'halftone-generator',
  copy,
  sizes: ['1.91:1'], variants: { hooks: ['Fresh karak', 'Morning karak'],
    ctas: ['Visit us', 'Book now'] }, seed: 2 };

async function run(name, { ws, proof = true, perf, door, repair }) {
  const base = path.join(tmp, name);
  const seen = { write: [], repair: [] };
  const agents = { write: async (...a) => { seen.write.push(a);
    return ws; },
  repair: async (_b, p, why) => { seen.repair.push(why);
    return repair ? repair(p) : p; },
  seat: async () => ({ ok: true }), revise: async (_b, p) => p };
  const seams = socialSeams({ arabicGate: standInArabic,
  agents, base, platform: 'instagram',
    jobsRoot: path.join(base, 'jobs'), job: `INT-social-${name}`, proof,
    briefOf: async () => brief, pictures: async () => ({ bytes,
      standIn: false }), performanceOf: async () => perf,
    ...(door ? { peopleDoor: door } : {}) });
  const set = await seams.makeSet('c', 'o', ws.length,
    '2026-12-21T08:00:00Z');
  if (!set.ok) throw new Error(`${name}: ${set.message}`);
  const dir = path.join(base, 'pieces', 'c', 'o');
  return { set, seen, dir, files: fs.readdirSync(dir) };
}

const out = {};
const a = await run('full', { ws: [post(FULL)] });
out.full = { ok: a.set.ok, piece: a.set.pieces[0], files: a.files };
// held without proof: the family is refused twice, the post stays plain
const h = await run('held', { proof: false, ws: [post({ family: 'poster',
  copy })] });
out.held = { piece: h.set.pieces[0], repairs: h.seen.repair.length,
  files: h.files };
// a plain post is exactly what it was
const p = await run('plain', { ws: [post(undefined)] });
out.plain = { files: p.set.pieces[0].files, design: p.set.pieces[0].design };
// a spilling headline goes back to the writer before any picture
const long = { ...FULL, copy: { ...copy, en: { headline: 'x '.repeat(40) } } };
const s = await run('spill', { ws: [post(long)], repair: (q) =>
  post({ ...FULL, look: undefined, variants: undefined, copy }) });
out.spill = { repairs: s.seen.repair.length, why: s.seen.repair[0],
  design: s.set.pieces[0].design?.family };
// two posts with a person: one character, one make, one edit
const calls = { make: 0, edit: 0, refs: [] };
const door = { make: async () => { calls.make++; return { bytes }; },
  edit: async (i) => { calls.edit++; calls.refs.push(i.refs.length);
    return { bytes }; } };
const sc = (n) => post({ family: 'poster', copy, people: {} },
  { picture: `Baker ${n} the tea tray in a Dubai majlis` });
const pe = await run('people', { ws: [sc('lifts'), sc('serves')], door });
out.people = { calls, pieces: pe.set.pieces.map((q) => q.design.people) };
// the trend layouts: a caption over the picture and a reaction grid
const tc = { en: { headline: 'Me after one karak' }, ar: { headline:
  'أنا بعد كوب كرك' } };
const cap = post({ copy: tc, trend: { format: 'caption', reply: { en:
  'Just one more', ar: 'كوب آخر فقط' } } });
const grid = post({ copy: tc, trend: { format: 'grid', labels: { en: ['a',
  'b', 'c', 'd'], ar: ['أ', 'ب', 'ج', 'د'] } } }, { day: '2026-12-30' });
const { makeDesign } = await import('./social-design.mjs');
const why = [];
for (const [i, w] of [cap, grid].entries()) {
  const r = await makeDesign({ id: `p${i}`, d: w.design, art: null,
    standIn: true, dir: os.tmpdir(), business: 'Marsa', proof: true,
    languages: ['en', 'ar'] });
  why.push(r.reasons.join('; '));
}
out.trend = { why };
// winners seed the writer
const rows = [1, 2, 3, 4].map((i) => ({ network: 'meta', adId: `a${i}`,
  variantId: null, currency: 'AED', impressions: 5000, clicks: i * 50,
  conversions: i, spend: 40,
  frequency: 1.5, traits: { hook: i % 2 ? 'proof' : 'offer',
    family: 'poster' } }));
const w = await run('winners', { ws: [post(undefined)], perf: rows });
out.winners = { arg: w.seen.write[0][4], file: w.files
  .includes('winners.json'), result: w.set.winners?.seeds?.length };

// the spec, the gate's texts and the winners step, on their own
const { designFaults, defaultBrand, normaliseDesign } = await import(
  './social-design-spec.mjs');
const { designTexts } = await import('./social-order-design.mjs');
const { winnersOf, seedLines } = await import('./social-winners.mjs');
const P = { proof: true, languages: ['en', 'ar'] };
const ok = { family: 'hearth', copy };
const row = (i, n) => ({ network: 'meta', adId: `a${i}`, variantId: null,
  currency: 'AED', impressions: n, clicks: i * 10, conversions: 1,
  spend: 5, frequency: 1, traits: { hook: `h${i % 2}` } });
const thin = await winnersOf([row(1, 5000), row(2, 5000), row(3, 50)]);
out.unit = { good: await designFaults(ok, P),
  bad: await designFaults({ ...ok, look: 'nope', sizes: ['3:1'],
    overlay: [{ layer: 'x', anchor: 'y' }], shape: '2:3' }, P),
  held: await designFaults(ok, { languages: ['en', 'ar'] }),
  trend: await designFaults({ ...ok, trend: { format: 'caption' } }, P),
  many: await designFaults({ ...ok, variants: { hooks: ['a', 'b', 'c',
    'd'], ctas: ['w', 'x', 'y', 'z'] } }, P),
  dress: await designFaults({ ...ok, people: { dress: 'bikini' } }, P),
  person: await designFaults({ copy, trend: { format: 'caption', reply: {
    en: 'Mohammed Rahman agrees', ar: 'x' } } }, P),
  place: await designFaults({ copy, trend: { format: 'caption', reply: {
    en: 'Al Karama knows', ar: 'x' }, allowNames: ['Al Karama'] } }, P),
  texts: designTexts({ copy, loop: { line: 'Order today' },
    variants: { hooks: ['H'], ctas: ['C'] } }),
  norm: normaliseDesign({ loop: { line: { en: 'Order', ar: 'اطلب' },
    accentWords: { en: ['Order'] } }, variants: { hooks: [{ en: 'h' }, 'g'],
    ctas: [{ en: 'c' }] } }, ['en', 'ar']),
  bothTexts: designTexts({ copy, loop: { line: { en: 'Order', ar: 'اطلب' } },
    variants: { hooks: [{ en: 'h', ar: 'ه' }], ctas: [] } }),
  none: await winnersOf([]), thin: { held: thin.held.length,
    leaked: JSON.stringify(thin).includes('headline'),
    lines: seedLines(thin).length },
  brand: [defaultBrand('Kestrel'), defaultBrand('Kestrel')] };
console.log(JSON.stringify(out));
