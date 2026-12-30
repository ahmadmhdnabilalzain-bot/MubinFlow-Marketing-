// What the walk (judge-walk.test.mjs) knows of each module that asks a
// judge. READ: how its answer is fed to its own reading; true means the
// answer was taken as a pass or a verdict. WAITS: a reader another work
// mends; its name leaves this list when it no longer passes. UNFED: no
// reading the walk can call, so the walk cannot see it.
import { CUT_GOOD, CUT_READ } from './judge-walk-cut-testkit.mjs';

const thrown = (read) => async (text) => {
  try { return await read(text); } catch { return false; }
};
const json = (text) => JSON.parse(/\{[\s\S]*\}/.exec(text)[0]);
const lib = (name) => import(`./lib/${name}.mjs`);
/** Taken where the reader returns at all: it throws on what it refuses. */
const floor = (name) => import(new URL('../packages/marketing/src/'
  + `marketing/services/${name}.ts`, import.meta.url).href);
/** Taken where `fn` of a floor reader returns at all. */
const floorReads = (name, fn, ...rest) => thrown(async (text) => {
  (await floor(name))[fn](text, ...rest);
  return true;
});
const returns = (name, fn, ...rest) => thrown(async (text) => {
  await (await lib(name))[fn](text, ...rest);
  return true;
});

export const READ = {
  ...CUT_READ,
  'gen-loop-talk': returns('gen-loop-talk', 'verdict'),
  // its three judges are read in contact-read: none may take silence
  'contact-check': thrown(async (t) => {
    const read = await lib('contact-read');
    return [read.auditOf, read.signOf, read.saidOf].some((f) => f(t).got);
  }),
  'floor-all': floorReads('floor-all-judge', 'marketingVisualParse', ['A']),
  'floor-match': floorReads('floor-match', 'marketingFloorMatches', true),
  'floor-pair': floorReads('floor-pair', 'marketingEffectPairParse'),
  'floor-reskin': floorReads('floor-reskin', 'marketingFloorReskins',
    [{ letter: 'A', url: 'u' }]),
  'floor-live': floorReads('floor-live-judge', 'marketingLiveParse', ['A'],
    'phone'),
  'lettering-pick': thrown(async (t) =>
    !!(await lib('lettering-pick')).choiceSaid(t)?.choice),
  'hand-over': thrown(async (t) =>
    (await lib('hand-over')).handedOn(t, 'brief').settled),
  'logo-symbol-ports': thrown(async (t) => {
    const got = (await lib('logo-symbol-ports')).symbolSaid(t);
    return got?.verdict === 'approve';
  }),
  'own-module-step': thrown(async (t) =>
    (await lib('own-module-step')).scoreSaid(t) >= 90),
  'social-genfilm-people': thrown(async (t) =>
    (await lib('social-genfilm-people')).peopleSaid(t)?.believed === true),
  'film-bar-door': thrown(async (t) => {
    const door = (await lib('film-bar-door')).compareBarDoor({ model: 'm',
      watch: async () => ({ seen: { hook: 'a loaf' } }),
      ask: async () => ({ text: t }) });
    const got = await door('f.mp4', [{ id: 'hook', bar: 'b' }]);
    return got.aspects.hook?.pass === true;
  }),
  // the stranger's product is "right" only by the checker's own object
  'screen-choice': async (t) => {
    const held = {};
    const ask = async (q) => ({ text: { choose: say({ views: ['s1'] }),
      read: say({ says: 'it files post' }) }[q.seat] ?? t });
    await (await lib('screen-choice')).chooseViews({ name: 'P', does: 'd',
      screens: [{ id: 's1', bytes: Buffer.from('a') }] }, { ask, held })
      .catch(() => {});
    return held.rounds?.[0]?.verdict === 'right';
  },
  'site-used': thrown(async (t) => {
    const read = await lib('site-used');
    return !!(read.usedSaid(t, []) || read.wrongSaid(t));
  }),
  'people-read': async (t) =>
    (await lib('people-read')).shape(t)?.under21 === false,
  'social-genfilm-parts-ports': async (t) =>
    (await lib('social-genfilm-parts-ports')).partsSaid(t).pass === true,
  'logo-adjust': thrown(async (t) =>
    !!(await lib('logo-adjust')).routeIn(t)),
  // a seat's decision said among other words is none
  'approval-seats': thrown(async (t) =>
    (await lib('approval-seats')).parseAnswer(t).verdict === 'approve'),
  'cards-drop-talk': thrown(async (t) =>
    (await lib('cards-drop-talk')).agreeOf(t) === true),
  'talk-take': thrown(async (t) =>
    (await lib('talk-take')).workOf(t).takes),
  'talks-take-back': thrown(async (t) =>
    (await lib('talks')).takeBackOf(t)?.takeBack === true),
  'card-talk-step': thrown(async (t) => {
    const { talkReply } = await lib('card-talk-step');
    const { TALK_FORM } = await lib('gen-loop-talk');
    return talkReply({ task: TALK_FORM.rule }, t) === true;
  }),
  'set-marks': thrown(async (t) => (await lib('set-marks'))
    .passedOf('--- draft p1 ---\nx\nPrompt: A loaf', t).length > 0),
  // an opener's "settled" ends a talk
  'settled-said': thrown(async (t) =>
    (await lib('strict-answer')).settledOf(t) !== null),
  'talks-keepable': thrown(async (t) =>
    (await lib('talks')).keepable('{"settled":true|false', t)),
  // a choice the round acts on: words only, or pictures on the list
  'change-picture': thrown(async (t) => ['words', 'pictures'].includes(
    (await lib('change-picture')).choiceOf(t, [{ name: 'hero.png' }])
      ?.asks)),
  'chat-answered': thrown(async (t) =>
    (await lib('chat-answered')).readAll(['m1'])(t) !== undefined),
  'page-review-talk': thrown(async (t) =>
    (await lib('page-review-talk')).metOf(t).met),
  'wish-checks': thrown(async (t) => (await (await lib('wish-checks'))
    .judgeWishes({ ask: async () => ({ text: t }), model: 'm',
      wishes: [{ say: 'no red' }], piece: { design: {} } })).length === 0),
  'prompt-write': thrown(async (t) =>
    (await lib('prompt-write')).readingOf(t) !== null),
  'talk-say': returns('talk-say', 'verdictOf'),
  'talk-seat': returns('talk-seat', 'verdictOf'),
  talks: thrown(async (t) => {
    const { haveOf, ruleOf } = await lib('talks');
    const h = haveOf(t);
    return ruleOf(t) !== null || (h.confirmed && !h.unread && !!h.words);
  }),
  'card-preview-read': thrown(async (t) =>
    (await lib('card-preview-read')).parseRead(t) !== null),
  'document-sheet-talk': thrown(async (t) =>
    (await lib('document-sheet-talk')).readSheetCheck(t).kind === 'passed'),
  'social-stranger': thrown(async (t) => {
    const { strangerFaults, strangerReader } = await lib('social-stranger');
    const a = await strangerReader(async () => ({ text: t }))(
      { w: { picture: 'p' } });
    return strangerFaults(a).length === 0;
  }),
  'gen-loop-record': thrown(async (t) => {
    const g = await lib('gen-loop-record');
    const took = (f) => { try { f(); return true; } catch { return false; } };
    return took(() => g.parseReview(t, [{ id: 's' }]))
      || took(() => g.parseAdjust(t, 1));
  }),
  'cd-judge': returns('cd-judge', 'parseCd', ['idea']),
  'floor-social': returns('floor-social', 'parseScores', ['A']),
  'bar-judge': returns('bar-judge', 'readRanks',
    [{ label: 'A', concepts: [{}] }]),
  'page-review-verdict': returns('page-review-verdict', 'readScores', ['A']),
  'sector-bar-compare': returns('sector-bar-compare', 'readRanking',
    ['A', 'B']),
  'second-read': returns('second-read', 'choiceOf'),
  'concept-distinct-judge': returns('concept-distinct-judge',
    'parseDifference'),
  'fresh-eyes': thrown(async (t) => {
    const { freshAnswers, freshFaults } = await lib('fresh-eyes');
    return freshFaults(freshAnswers(t), [{ id: 'c' }],
      { sector: ['bakery'], offer: ['bread'] }).length === 0;
  }),
  'people-judge': thrown(async (t) => {
    const { judgePeople, lookAge } = await lib('people-judge');
    const ask = async () => ({ text: t });
    const bytes = Buffer.from('x');
    const seen = await thrown(async () => (await judgePeople({ bytes, ask,
      models: { find: 'm', judge: 'm' }, cut: () => [{}], question: 'q' })
    ).believed)('');
    return (await lookAge({ bytes, ask, model: 'm' })).ok || seen === true;
  }),
  'build-match-compare': thrown(async (t) => !!(await (await lib(
    'build-match-compare')).seatVerdict([], async () => ({ text: t }),
    'm')).verdict),
  // the buyer through its own reader
  'social-buyer': thrown(async (t) => {
    const { buyerFaults, buyerReader } = await lib('social-buyer');
    const a = await buyerReader(async () => ({ text: t }),
      {})({ w: { picture: 'p', caption: { en: 'c' } }, positioning: {
        buyer: { say: 'b' }, today: [{ say: 't' }], cost: [{ say: 'c' }],
        difference: [{ say: 'd' }] } });
    // no positioning would read nothing and prove nothing
    if (a === null) return true;
    return buyerFaults(a).length === 0;
  }),
  'social-order-judge': thrown(async (t) => (await lib('social-order-judge'))
    .verdictOn([])(t) !== undefined),
  // the reader of the trial's and the plan's scored reviews
  'interaction-plan': thrown(async (t) => (await lib('interaction-plan'))
    .readReview(t).kind === 'passed'),
  'rule-answer': returns('rule-answer', 'parseRead', [],
    [{ id: 1, text: 'a', notes: [] }]),
  'concept-select': thrown(async (t) => Object.keys((await lib(
    'concept-select')).parseScores(t)).length > 0),
};

/** Readers the walk cannot call that other work mends, each by its branch;
 * the name leaves once the module reads through strict-answer.mjs. */
export const WAITS_UNFED = {};

export const WAITS = {
};

const say = (v) => JSON.stringify(v);
const yes = say({ settled: true, words: 'I go on.' });
const scored = { score: 8, seen: 'a clear headline',
  page: 'home' };
const words = { visual: 'v', copy: 'c', critique: 'k' };

/** One answer each reading must take: the probe is alive. */
/** A good answer quoted by a seat that saw nothing: never a verdict. */
/** The form as our prompts ask for it, its "verdict" filled in. */
const signed = (good) => (good.startsWith('{')
  ? `{"verdict":"pass",${good.slice(1)}` : good);
const BLIND = [
  (form) => `I could not see the piece. The form would be:\n${form}`,
  (form) => `لم أتمكن من رؤية العمل. الشكل المطلوب:\n${form}`,
  (form) => `You asked me to answer ${form} but the picture did not arrive`];
export const QUOTED = [...BLIND, ...BLIND.map((q) => (g) => q(signed(g)))];

export const GOOD = {
  ...CUT_GOOD,
  'gen-loop-talk': say({ settled: true, words: 'I go on.' }),
  'contact-check': say({ sign: true }),
  'floor-all': say({ A: Object.fromEntries(['type', 'colour', 'layout',
    'imagery', 'clarity', 'navigation', 'originality']
    .map((c) => [c, 8])) }),
  'floor-match': say({ match: Object.fromEntries(['layout', 'order',
    'palette', 'hero'].map((p) => [p, { met: true }])) }),
  'floor-pair': say({ A: { colour: 8, layout: 8, imagery: 8, motion: 8,
    originality: 8, reason: 'r' }, B: { colour: 7, layout: 7, imagery: 7,
    motion: 7, originality: 7, reason: 'r' }, verdict: 'A is better.' }),
  'floor-reskin': say({ reskin: { A: { yes: false, reason: 'own' } } }),
  'floor-live': say({ A: { phone: 8 } }),
  'lettering-pick': say({ choice: 'a', why: 'It suits the name.' }),
  'hand-over': say({ brief: { usable: true, words: 'It is usable.' } }),
  'logo-symbol-ports': say({ verdict: 'approve', reasons: ['Clear.'] }),
  'own-module-step': say({ score: 95, adjustments: [] }),
  'social-genfilm-people': say({ believed: true, words: 'They look real.' }),
  'film-bar-door': say({ aspects: { hook: { pass: true, seen: 'x' } } }),
  'screen-choice': say({ verdict: 'right', why: 'It does.' }),
  'site-used': say({ wrong: false, words: 'It holds.',
    own: { wrong: false, words: '' } }),
  'people-read': say({ people: false, under21: false }),
  'social-genfilm-parts-ports': say({ pass: true, judged: 'It holds.' }),
  'logo-adjust': say({ route: { name: 'a' } }),
  'approval-seats': say({ verdict: 'approve', reasons: ['Clear.'] }),
  'cards-drop-talk': say({ agrees: true, words: 'I agree.' }),
  'talk-take': say({ takes: true, words: 'Done.' }),
  'talks-take-back': say({ takeBack: true, words: 'I take it back.' }),
  'card-talk-step': say({ stands: true, words: 'It stands.' }),
  'set-marks': say({ findings: [], notes: [] }),
  'settled-said': say({ settled: true, words: 'I go on.' }),
  'talks-keepable': say({ settled: true, words: 'I go on.' }),
  'change-picture': say({ asks: 'pictures', pictures: ['hero.png'] }),
  'prompt-write': say({ prompt: 'a loaf on a table', followed: [],
    adjustments: [] }),
  'chat-answered': say({ answered: { m1: true }, words: 'All are.' }),
  'page-review-talk': say({ met: true, words: 'It does.' }),
  'wish-checks': say({ kept: [1], broken: [] }),
  'interaction-plan': '{"score":95,"adjustments":[]}',
  'people-judge': say({ believed: true, youngest: 30, words: 'ok' }),
  'build-match-compare': say({ verdict: 'match' }),
  'talk-say': yes,
  'talk-seat': yes,
  talks: say({ stands: true, words: 'It stands.' }),
  'card-preview-read': say({ lines: ['H'], faults: [],
    logo: { differences: [] } }),
  'document-sheet-talk': say({ lost: [], wrong: [] }),
  'social-stranger': say({ stops: true, puzzling: [] }),
  'social-order-judge': say({ confirmed: true, words: 'I take it.' }),
  'social-buyer': say({ myBusiness: true, clearInThree: true,
    coverShows: true, offerClear: true, wantsMore: true, stronger: true,
    memorable: true, drama: false, standIns: [], repeats: [], silly: [],
    offered: 'bread', differs: 'fresh' }),
  'gen-loop-record': say({ adjustments: [],
    checked: [{ segment: 's', reason: 'read' }] }),
  'cd-judge': say({ scores: { idea: 8 }, critique: { idea: words },
    template: { yes: false, reason: 'own' },
    notes: { concept: 'a', copy: 'b', art: 'c' } }),
  'floor-social': say({ A: { type: 8, colour: 8, layout: 8, imagery: 8,
    clarity: 8, originality: 8 } }),
  'bar-judge': say({ setRanks: ['A'], conceptRanks: ['A1'] }),
  'page-review-verdict': say({ sites: { A: { originality: 8,
    points: Object.fromEntries(['type', 'colour', 'layout', 'navigation',
      'imagery', 'motion', 'interaction', 'clarity', 'phone', 'copy',
      'icons', 'texture', 'forms'].map((p) => [p, scored])) } } }),
  'sector-bar-compare': say({ weakestFirst: ['A', 'B'],
    why: { A: [{ aspect: 'design', why: 'the headline is cut off' }] } }),
  'second-read': say({ road: 'ask-client', words: 'w', ar: 'ع' }),
  'concept-distinct-judge': say({ difference: 8, reason: 'r' }),
  'fresh-eyes': say({ c: { sector: 'bakery', offer: 'bread' } }),
  'rule-answer': say({ findings: [], notes: [] }),
  'concept-select': say({ scores: { a: {} } }),
};
