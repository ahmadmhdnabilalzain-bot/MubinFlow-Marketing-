// The concept-judge talks (org/talk-channels.json): what the distinctness
// judge or the creative director faulted, the maker makes again, and only
// the same seat's reading of the new version confirms.
import { ruledText } from './talk-state.mjs';
import path from 'node:path';
import { claudeAsk } from './claude-ask.mjs';
import { stampTalk } from './media-talk.mjs';
import { doorSeats, filedAs, laterAnswer, settleSoFar, spokeOf, talkFor,
  wasRuled } from './talk-seats.mjs';
import { withUsage } from './usage.mjs';

const MAKER = 'creative-director';
const RULING = ' stands true: the document stands; stands false: it '
  + 'is not filed).';
const UNLIKE = /the judge rates the difference/;

/** Each matter: who raised it, its faults in a judgement, and whether
 * that judgement read the matter at all. */
export const MATTERS = {
  distinct: { opener: 'marketing-strategist',
    faults: (j) => (j.kind === 'gate' ? j.fix.filter((f) => UNLIKE.test(f))
      : []),
    read: (j) => j.approved || j.kind === 'review' },
  // signed by the managing director: never the maker itself (5de)
  review: { opener: 'managing-director',
    faults: (j) => (j.kind === 'review' && !j.directorOk ? j.whole : []),
    read: (j) => !!(j.approved || j.directorOk) },
  // the seat that wrote no direction (`c.seat`): its own matter
  independent: {
    faults: (j) => (j.independent?.ok === false
      ? [j.independent.text] : []),
    read: (j) => !!j.independent,
    passed: (j) => j.independent?.text },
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
  const said = faults.join('; ');
  const file = `website-concept version ${version}`;
  const answers = (c.doc.record.envelope.answers ?? [])
    .map((a) => a.answer).filter(Boolean).join('; ');
  const seats = { ...doorSeats(door(base, deps), RULING), act: null };
  return settleSoFar(c.talks.talks, { id, channel: 'concept-judge',
    opener: m.opener ?? c.seat, answerer: MAKER, save: c.talks.save,
    material: () => JSON.stringify(j),
    about: open ? undefined : said, fact: filedAs(version, file),
    // content: the words of the call that was read, else the seat is asked
    read: async (t) => {
      if (faults.length) return { settled: false, words: said };
      const own = m.passed?.(j);
      return own ? { settled: true, words: own } : seats.reread(t);
    },
    again: laterAnswer(version, file, answers), ...seats });
}

/** Moves the matters this judgement touches. { accept } or { reject }
 * where a ruling has ended one; else nothing. */
export async function hearConcept(c, j, base, deps) {
  const up = await hearMatters(c, j, base, deps);
  // the review on file says where the concept's talks stand
  const review = c.reviews.at(-1)?.abs;
  const talks = c.talks.talks.filter((t) =>
    t.id.startsWith(`${base.job}/concept-`));
  // a run writes only in its own job folder: a review carried on from a
  // copy's record stays as its own run left it
  const elsewhere = review && c.dir
    && path.relative(c.dir, path.resolve(review)).startsWith('..');
  if (review && !elsewhere) {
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
    const ruling = ruledText(t);
    return t.stands === false ? { reject: ruling } : { accept: true };
  }
  return null;
}
