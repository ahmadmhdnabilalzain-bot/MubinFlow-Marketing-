// The concept-judge talks (org/talk-channels.json): what the distinctness
// judge or the creative director faulted, the maker makes again, and only
// the same seat's reading of the new version confirms.
import { claudeAsk } from './claude-ask.mjs';
import { stampTalk } from './media-talk.mjs';
import fs from 'node:fs';
import { doorSeats, madeAnswer, settleSoFar, spokeOf, talkFor, versionTag,
  wasRuled } from './talk-seats.mjs';
import { withUsage } from './usage.mjs';

const MAKER = 'creative-director';
const RULING = ' Begin with ACCEPT: (the document stands) or REJECT: (it '
  + 'is not filed).';
const UNLIKE = /the judge rates the difference/;

/** Each matter: who raised it, its faults in a judgement, whether that
 * judgement read the matter at all, and what its judge said. */
export const MATTERS = {
  distinct: { opener: 'marketing-strategist',
    faults: (j) => (j.kind === 'gate' ? j.fix.filter((f) => UNLIKE.test(f))
      : []),
    read: (j) => j.approved || j.kind === 'review',
    said: (j, c) => JSON.parse(fs.readFileSync(c.distinctAbs, 'utf8'))
      .pairs.map((p) => p.reason).join('; ') },
  review: { opener: 'managing-director',
    faults: (j) => (j.kind === 'review' && !j.directorOk ? j.whole : []),
    read: (j) => !!(j.approved || j.directorOk),
    said: (j, c) => c.reviews.at(-1).text },
  // the seat that wrote no direction (`c.seat`): its own matter
  independent: {
    faults: (j) => (j.independent?.ok === false
      ? [j.independent.text] : []),
    read: (j) => !!j.independent,
    said: (j) => j.independent.text },
};

const door = (base, deps) => ({ agent, ...q }) => withUsage({
  actions: ['judge:page-layout'], job: base.job, step: 'concept-talk',
  role: agent, service: 'website', root: deps.jobsRoot },
() => (deps.ask ?? claudeAsk)({ ...q, step: 'review' }));

async function hearOne(c, j, name, base, deps) {
  const m = MATTERS[name];
  const faults = m.faults(j);
  const version = c.doc.record.envelope.version;
  const { id, open } = talkFor(c.talks.talks,
    `${base.job}/concept-${name}`, version);
  if (!faults.length && !(open && m.read(j))) return null;
  const words = faults.length ? faults.join('; ') : m.said(j, c);
  const said = `${versionTag(version)} ${words}`;
  return settleSoFar(c.talks.talks, { id, channel: 'concept-judge',
    opener: m.opener ?? c.seat, answerer: MAKER, about: said,
    save: c.talks.save,
    read: async () => ({ settled: !faults.length, words: said }),
    again: madeAnswer(version,
      () => JSON.stringify(c.doc.record.body.landingConcepts)),
    ...doorSeats(door(base, deps), RULING) });
}

/** Moves the matters this judgement touches. { accept } or { reject }
 * where a ruling has ended one; else nothing. */
export async function hearConcept(c, j, base, deps) {
  const up = await hearMatters(c, j, base, deps);
  // the review on file says where the concept's talks stand
  const review = c.reviews.at(-1)?.abs;
  const talks = c.talks.talks.filter((t) =>
    t.id.startsWith(`${base.job}/concept-`));
  if (review) {
    stampTalk(review,
      talks.find((t) => t.state !== 'confirmed') ?? talks.at(-1));
  }
  return up;
}

async function hearMatters(c, j, base, deps) {
  for (const name of Object.keys(MATTERS)) {
    const t = await hearOne(c, j, name, base, deps);
    // a ruling is on the version it was made on, not on a later one
    if (j.approved || !wasRuled(t) || t.state !== 'confirmed'
      || !spokeOf(t, c.doc.record.envelope.version)) continue;
    const ruling = t.turns.find((x) => x.kind === 'ruling').text;
    return /^\s*ACCEPT/i.test(ruling) ? { accept: true }
      : { reject: ruling };
  }
  return null;
}
