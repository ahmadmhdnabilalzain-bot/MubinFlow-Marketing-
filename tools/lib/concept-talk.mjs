// The concept-judge talks (org/talk-channels.json): what the distinctness
// judge or the creative director faulted, the maker makes again, and only
// the same seat's reading of the new version confirms.
import { claudeAsk } from './claude-ask.mjs';
import { doorSeats, laterAnswer, settleSoFar, versionTag, wasRuled }
  from './talk-seats.mjs';
import { withUsage } from './usage.mjs';

const MAKER = 'creative-director';
const RULING = ' Begin with ACCEPT: (the document stands) or REJECT: (it '
  + 'is not filed).';
const UNLIKE = /the judge rates the difference/;

/** Each matter: who raised it, its faults in a judgement, and whether
 * that judgement read the matter at all. */
export const MATTERS = {
  distinct: { opener: 'marketing-strategist',
    faults: (j) => (j.kind === 'gate' ? j.fix.filter((f) => UNLIKE.test(f))
      : []),
    read: (j) => j.approved || j.kind === 'review' },
  review: { opener: 'creative-director',
    faults: (j) => (j.kind === 'review' ? j.whole : []),
    read: (j) => !!j.approved },
};

const door = (base, deps) => ({ agent, ...q }) => withUsage({
  actions: ['judge:page-layout'], job: base.job, step: 'concept-talk',
  role: agent, service: 'website', root: deps.jobsRoot },
() => (deps.ask ?? claudeAsk)({ ...q, step: 'review' }));

async function hearOne(c, j, name, base, deps) {
  const m = MATTERS[name];
  const id = `${base.job}/concept-${name}`;
  const faults = m.faults(j);
  const open = c.talks.talks.some((t) => t.id === id);
  if (!faults.length && !(open && m.read(j))) return null;
  const version = c.doc.record.envelope.version;
  const said = `${versionTag(version)} ${faults.join('; ') || 'Passed.'}`;
  return settleSoFar(c.talks.talks, { id, channel: 'concept-judge',
    opener: m.opener, answerer: MAKER, about: said, save: c.talks.save,
    read: async () => ({ settled: !faults.length, words: said }),
    again: laterAnswer(version), ...doorSeats(door(base, deps), RULING) });
}

/** Moves the matters this judgement touches. { accept } or { reject }
 * where a ruling has ended one; else nothing. */
export async function hearConcept(c, j, base, deps) {
  for (const name of Object.keys(MATTERS)) {
    const t = await hearOne(c, j, name, base, deps);
    if (j.approved || !wasRuled(t) || t.state !== 'confirmed') continue;
    const ruling = t.turns.find((x) => x.kind === 'ruling').text;
    return /^\s*ACCEPT/i.test(ruling) ? { accept: true }
      : { reject: ruling };
  }
  return null;
}
