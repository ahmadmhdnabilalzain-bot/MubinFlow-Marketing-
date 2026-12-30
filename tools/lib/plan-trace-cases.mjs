// The cases of tools/plan-trace-seams.test.mjs and the proof of
// docs/verification/plan-trace.txt, run under tsx (the seams import
// TypeScript): the real writer loop (a scripted ask, no model), the
// real order seams, the film's doors faked, the describer faked with a
// description that leaves one beat out. Nothing is sent, nothing spent.
// Prints the transcript lines, then one JSON line of the findings.
import { standInBriefSeats }
  from './social-video-brief-standin.mjs';
import { SEAT_YES } from './seat-yes.mjs';
import { standInTalk } from './social-talk-standin.mjs';
import { ruleAnswer } from './rule-read-standin.mjs';
import { standInArabic } from './social-arabic.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { socialSeams } from './social-approved-seams.mjs';
import { loopWriter } from './social-loop.mjs';
import { loopConfig } from './gen-loop-config.mjs';
import { fakePorts } from './genfilm-fakes.mjs';
import { standInPng } from './social-pictures.mjs';
import { promptTrace } from './plan-prompt.mjs';
import { planShots } from './social-genfilm-plan.mjs';
import { looksOf } from './social-genfilm-look.mjs';

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'plantrace-'));
process.env.MARKETING_ZIPS_DIR = path.join(base, 'zips');
const AT = '2026-12-21T08:00:00Z';
const say = [];
const note = (t) => { say.push(t); };
const open = { ...loopConfig(), reviewHold: { held: false, rule: '4ts' } };
const ids = (t) => [...t.matchAll(/## segment (\S+)/g)].map((m) => m[1]);
const claim = (id, how) => [{ id, how }];
const SPEAKER = { look: 'A woman in her thirties in a plain long blouse at a '
  + 'bakery counter', voice: { language: 'en' } };
const SHOTS = [['She greets the camera at the counter', 3,
  'Fresh from the oven at seven, come by.'],
['Hands lift a warm loaf from the oven tray', 4],
['A row of loaves cools on the marble counter', 4],
['The baker boxes two loaves with a paper strip', 4],
['The shopfront door opens onto a quiet street', 5]];
const BEATS = ['hook', 'problem', 'solution', 'proof', 'cta'];

/** The film plan: five shots in the ad shape, every claim from `id`. */
function adFilm(id, { drop, bad } = {}) {
  const shots = SHOTS.map(([scene, seconds, line], i) => ({ scene,
    seconds, ...(line ? { line } : {}), applied: claim(i === 1 && bad
      ? bad : id, `shot ${i + 1} follows the segment`) }));
  const beats = BEATS.map((beat, i) => ({ beat, shots: [`s${i + 1}`],
    applied: claim(id, `${beat} beat as the segment orders it`) }));
  return { speaker: SPEAKER, shape: 'ad', length: 20, shots,
    beats: drop ? beats.filter((b) => b.beat !== drop) : beats };
}

const reelOf = (film) => ({ kind: 'reel', platform: 'instagram',
  day: '2026-12-25', picture: 'Loaves on marble in morning light',
  caption: { en: 'Bread, ready by 3 pm.',
    ar: 'نخبز لكم كل صباح.' }, film });

/** A scripted ask: the draft is the pieces `make(firstId)` builds. */
const askOf = (make) => async (c) => ({ model: c.model,
  // the loop's rule read (5br) gets the stand-in reader's answer
  text: c.system?.includes('Rule read.') ? ruleAnswer(c.task)
    : c.step === 'review' ? JSON.stringify({ adjustments: [],
    checked: ids(c.carried).map((s) => ({ segment: s, reason: 'read' })) })
    : JSON.stringify([make(ids(c.carried)[0])]) });

const rows = (d, n) => ({ text: SHOTS.slice(0, n).map(([s], i) => `${
  i ? d[i - 1] : 0}.0-${d[i]}.0 s: ${s} Direction: none.`).join('\n') });

const talkDir = () => ({ dir: fs.mkdtempSync(
  path.join(os.tmpdir(), 'plan-trace-')) });

function rig(name, { make, fix, describe }) {
  const log = { calls: [], repairs: [], seat: [], desc: 0 };
  const agents = { ...standInBriefSeats, write: loopWriter(askOf(make),
    { config: open, folder: talkDir() }),
    repair: async (_b, p, why) => { log.repairs.push(why);
      return fix(p, log.repairs.length); },
    seat: async (_b, _p, _w, facts) => { log.seat.push(facts);
      return SEAT_YES; },
    revise: async (_b, p) => p };
  const seams = socialSeams({ arabicGate: standInArabic, talkAsk: standInTalk,
  agents, base, platform: 'instagram',
    jobsRoot: path.join(base, 'jobs'), job: `INT-social-${name}`,
    pictures: async () => ({ bytes: standInPng(), standIn: true }),
    briefOf: async () => ({ languages: ['en'], business: 'K', sector: 'bakery',
      goals: 'orders', tone: 'warm',
      // every figure the pieces say is a filed fact (4zd)
      facts: { hours: ['Bread is ready by 3 pm, baked from 7'] } }),
    catalogue: 'CAT',
    describe: async () => describe(++log.desc),
    genPorts: async () => fakePorts(log.calls, { voiceSeconds: 2.4 }) });
  return { log, seams };
}

const out = {};
{ // 1. a claim the step did not retrieve, a beat missing: refused, fixed
  const r = rig('claims', { make: (id) => reelOf(adFilm(id,
    { drop: 'cta', bad: 'social/invented-rule' })),
  fix: (p) => reelOf(adFilm(p.retrieved[0].id)),
  describe: () => rows([3, 7, 11, 15, 20], 5) });
  const set = await r.seams.makeSet('c', 'o-claims', 1, AT);
  out.claims = { ok: set.ok, repairs: r.log.repairs.length,
    reasons: r.log.repairs[0] };
  note('1. a plan that names a rule its step did not read, and has no '
    + 'cta beat, goes back to the writer before any call:');
  for (const x of r.log.repairs[0] ?? []) note(`   - ${x}`);
  note(`   after the repair: made=${set.ok}, doors called=${r.log.calls
    .length > 0}`);
}
{ // 2. the film is made; the describer leaves the fourth shot out
  const gone = () => ({ text: rows([3, 7, 11, 15, 20], 5).text
    .split('\n').filter((_l, i) => i !== 3).join('\n') });
  const r = rig('sheet', { make: (id) => reelOf(adFilm(id)),
    fix: (p) => ({ ...p, film: { ...p.film, shots: p.film.shots.map(
      (s, i) => (i === 3 ? { ...s, scene: `${s.scene}, closer` } : s)) } }),
  describe: (n) => (n === 1 ? gone() : rows([3, 7, 11, 15, 20], 5)) });
  const set = await r.seams.makeSet('c', 'o-sheet', 1, AT);
  const p = set.pieces[0];
  out.prompts = p.film.shots.map((s) => ({ shot: s.id,
    held: typeof s.prompt === 'string' && s.prompt.length > 20 }));
  out.shotIds = r.log.calls.filter((x) => x.name === 'shot')
    .map((x) => x.arg.shot);
  const sen = await r.seams.senior('c', 'o-sheet', p);
  out.sheet = { ok: sen.ok, repairs: r.log.repairs.length,
    reason: r.log.repairs[0]?.[0], seatCalls: r.log.seat.length,
    describes: r.log.desc,
    rows: sen.piece?.film?.planSheet?.map((x) => `${x.shot}:${x.status}`),
    file: fs.existsSync(path.join(base, 'pieces', 'c', 'o-sheet',
      'p1-plan-sheet.json')) };
  note('2. the film is made; its description leaves out the fourth '
    + 'shot:');
  note(`   shot ids on the calls: ${out.shotIds.join(' ')}`);
  note(`   the seat is not asked; the piece goes back: ${out.sheet.reason}`);
  note(`   after the repair the sheet reads: ${out.sheet.rows?.join(' ')}`);
  note(`   signed off=${sen.ok}, sheet filed=${out.sheet.file}; rows:`);
  for (const x of sen.piece?.film?.planSheet ?? []) note(`   ${x.shot} | `
    + `${x.status} | coverage ${x.coverage} | length ${x.measure.length
      .made} s of ${x.measure.length.asked}${x.measure.sync ? `, mouth ${
      x.measure.sync}` : ''}`);
}
{ // 3. a prompt that drifts from its shot, named in words
  const film = { speaker: SPEAKER, shots: [{ scene: SHOTS[1][0],
    seconds: 4 }] };
  const plan = await looksOf({ plan: planShots(film), d: {} });
  const s = plan.shots[0];
  const sent = (t) => promptTrace({ s, film, planned: film.shots[0],
    call: { prompt: t } });
  const good = sent(`${s.scene} Vertical film, no text on screen.`);
  const drift = sent(`${s.scene} A crowd of customers watches, a banner `
    + 'with a slogan behind. Vertical film, no text on screen.');
  out.drift = { goodFaults: good.faults.length, faults: drift.faults };
  note('3. a prompt that gained a crowd and a banner is refused:');
  for (const x of drift.faults) note(`   - ${x}`);
}
{ // 4. a post: its picture prompt kept to the plan, its picture read
  const post = (id) => ({ kind: 'post', platform: 'instagram',
    day: '2026-12-28', picture: 'Loaves on marble in morning light',
    caption: { en: 'Bread, ready by 3 pm.', ar: 'نخبز لكم كل صباح.' },
    applied: claim(id, 'one subject, natural light, no faces') });
  const asked = [];
  const FULL = ['Loaves on marble in morning light, a crowd of customers '
    + 'and a sign with lettering', 'Loaves on warm marble in soft morning '
    + 'light, no text, no people'];
  const seen = [];
  const agents = { ...standInBriefSeats, write: loopWriter(askOf(post),
    { config: open, folder: talkDir() }),
    repair: async (_b, p, why) => { asked.push(why); return p; },
    seat: async () => SEAT_YES, revise: async (_b, p) => p };
  const seams = socialSeams({ arabicGate: standInArabic, talkAsk: standInTalk,
  agents, base, platform: 'instagram',
    jobsRoot: path.join(base, 'jobs'), job: 'INT-social-post',
    pictures: async (o) => { for (const t of FULL) seen.push(
      o.planCheck(t)); return { bytes: standInPng(), standIn: true }; },
    describePicture: async () => ({ text: asked.length ? 'Loaves on '
      + 'warm marble in morning light' : 'A bare marble counter, empty' }),
    briefOf: async () => ({ languages: ['en'], business: 'K', sector: 'bakery',
      goals: 'orders', tone: 'warm',
      facts: { hours: ['Bread is ready by 3 pm'] } }), catalogue: 'CAT' });
  const set = await seams.makeSet('c', 'o-post', 1, AT);
  const sen = await seams.senior('c', 'o-post', set.pieces[0]);
  out.post = { drift: seen[0], clean: seen[1], returned: asked[0],
    ok: sen.ok };
  note('4. a post: a full picture prompt that adds a crowd and '
    + 'lettering, then one that keeps to the plan:');
  for (const x of seen[0]) note(`   - ${x}`);
  note(`   the clean prompt: ${seen[1].length} faults`);
  note(`   the made picture does not show the plan: ${asked[0]?.[0]}`);
  note(`   after the repair signed off=${sen.ok}`);
}
console.log(say.join('\n'));
console.log(JSON.stringify(out));
