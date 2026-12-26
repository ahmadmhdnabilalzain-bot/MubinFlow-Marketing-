// Live proof (4kg): long text through the real website copy, concept card
// and social paths, with recorded stand-in seats. No paid call.
//   node --import tsx tools/live/limits-proof.mjs
import { standInArabic } from '../lib/social-arabic.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const t = (p) => import(new URL(`../lib/${p}`, import.meta.url));
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'proof-'));
const sentence = 'Every order is baked to the plan you approve, and we '
  + 'tell you when it leaves the kitchen.';
const LONG = Array(16).fill(sentence).join(' ');
const nwords = (s) => s.split(/\s+/).length;
const say = (...x) => console.log(...x);

async function website() {
  const { websiteCopy } = await t('site-copy-doc.mjs');
  const { ORDER, FACTS, ctxOf, valid } = await t('site-testkit.mjs');
  const { answerBlockFaults } = await t('answer-block-gate.mjs');
  const ctx = ctxOf(tmp());
  const under = ctx.seat;
  const title = 'Custom cakes for weddings, offices and family days in '
    + 'Dubai, baked to your approved design and date';
  ctx.seat = async (q) => {
    const said = await under(q);
    if (!/^Page "/.test(q.task) || q.step.endsWith('-ar')) return said;
    const j = JSON.parse(said);
    return JSON.stringify({ ...j, titleEn: title, descriptionEn: LONG,
      english: j.english.replace(/Cakes made for your event\.( cake)+/,
        LONG) });
  };
  const doc = (await websiteCopy(ORDER, FACTS, ctx)).document;
  valid('website-copy', doc);
  const page = doc.body.pages[1];
  say('WEBSITE: copy filed and passes its schema; seat calls',
    ctx.calls.length);
  say('  answer paragraph words', nwords(LONG), 'whole on the page:',
    doc.body.pages.every((p) => JSON.stringify(p).includes(LONG)));
  say('  title characters', title.length, 'whole:',
    JSON.stringify(page).includes(title));
  say('  answer-block faults:', answerBlockFaults(page.english ?? '').length);
}

async function card() {
  const { conceptSheet } = await t('concept-sheet.mjs');
  const { draftCards, gateCards } = await t('concept-cards.mjs');
  const { standInAsk } = await t('cards-standin.mjs');
  const { MODELS } = await t('cards-test-kit.mjs');
  const { madeOwnSite } = await t('made-order.mjs');
  const { cardConcept } = await t('concept-expand.mjs');
  const order = madeOwnSite();
  const seats = await draftCards(order, { ask: standInAsk(order), jobsRoot:
    tmp(), job: 'J1', models: MODELS });
  const before = gateCards(order, seats.cards).kept;
  const motion = `${before[0].motion} ${'The screens settle one by one, '
    .repeat(1)}${'calmly and in order, '.repeat(60)}then rest.`;
  const long = { ...before[0], motion };
  const got = gateCards(order, [long]);
  say('CONCEPT CARD: sheet characters', conceptSheet(order).text.length);
  say('  card motion characters', motion.length, 'words',
    nwords(motion), '| kept:', got.kept.length, '| faults:',
    got.dropped.flatMap((d) => d.faults).length);
  const concept = cardConcept(order, got.kept[0] ?? long);
  say('  concept holds the motion whole:', concept.motion === motion);
}

async function social() {
  const { socialSeams } = await t('social-approved-seams.mjs');
  const { standInPng } = await t('social-pictures.mjs');
  const { fakePorts } = await t('genfilm-fakes.mjs');
  const base = tmp();
  process.env.MARKETING_ZIPS_DIR = path.join(base, 'zips');
  const AR = JSON.parse(fs.readFileSync(new URL(
    '../fixtures/genfilm-long-caption-ar.json', import.meta.url),
    'utf8')).caption;
  const scene = `The oven door opens on a tray of dates. ${
    'Steam rises slowly past the brass scale on the marble counter. '
      .repeat(14)}`.trim();
  const log = [];
  const reel = { kind: 'reel', platform: 'instagram', day: '2026-12-25',
    picture: 'Loaves on marble in morning light',
    caption: { en: LONG, ar: AR },
    film: { script: [scene, 'Loaves slide onto the counter'],
      seconds: 16 } };
  const why = [];
  const seams = socialSeams({ arabicGate: standInArabic, base,
    agents: { write: async () => [reel], seat: async () => ({ ok: true }),
      repair: async (_b, p, r) => { why.push(r); return p; },
      revise: async (_b, p) => p },
    platform: 'instagram', pictures: async () => ({ bytes: standInPng(),
      standIn: true }), jobsRoot: path.join(base, 'jobs'),
    job: 'INT-social-proof', briefOf: async () => ({ business: 'K',
      sector: 'bakery', goals: 'orders', tone: 'warm' }), catalogue: 'CAT',
    describe: async () => ({ text: 'WRITTEN DESCRIPTION' }),
    genPorts: async () => fakePorts(log) });
  const set = await seams.makeSet('c1', 'o-proof', 1,
    '2026-12-22T08:00:00Z');
  const piece = set.pieces?.[0];
  say('SOCIAL: set made:', set.ok, set.message ?? '', '| repairs', why.length,
    why.flat().join(' | '));
  say('  caption characters', LONG.length, 'whole:',
    piece?.caption?.en === LONG);
  say('  scene characters', scene.length, 'whole in a shot prompt:',
    log.some((c) => JSON.stringify(c).includes(scene)),
    '| film file:', Boolean(piece?.film?.file));
  const { overNote, NOTE_MAX } = await t('client-bounds.mjs');
  say('GUARD: a note of', NOTE_MAX + 1, 'characters:',
    overNote('x'.repeat(NOTE_MAX + 1)));
}

async function context() {
  const { contextParts } = await t('order-context.mjs');
  const { CONTEXT_MAX } = await t('context-guard.mjs');
  const talkOfSize = (talk) => {
    const file = path.join(tmp(), 'intake.json');
    fs.writeFileSync(file, JSON.stringify({ transcript: talk }));
    return contextParts({ client: 'c', intake: { file } }).talk;
  };
  const talk = `${LONG} `.repeat(60);
  say('CONTEXT: talk characters', talk.length, 'whole:',
    talkOfSize(talk) === talk);
  try { talkOfSize('x'.repeat(CONTEXT_MAX)); } catch (e) {
    say('  past the bound:', e.message);
  }
}

await website();
await card();
await social();
await context();
