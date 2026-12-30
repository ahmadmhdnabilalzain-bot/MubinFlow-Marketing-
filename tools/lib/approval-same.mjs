// A reviewer who brings a matter on a piece that has a ruling: the manager
// who ruled is shown the earlier rulings and says first, by meaning and in
// its own words, whether this is one of them. If it is, the ruling stands,
// the reviewer confirms it in its own words and nothing is opened.
import { clearly } from './approval-asks.mjs';
import { openOf, said } from './approval-talks.mjs';
import { otherWork } from './talk-second.mjs';

// only rulings on the version that stands: a new one is read afresh
const ruled = (run) => run.talks.filter((t) => t.ruler
  && t.state === 'confirmed' && t.id.split(':')[1] === run.artifact
  && !otherWork(t, run.work?.()));

const shown = (t, n) => ({ seat: t.ruler, kind: `ruling ${n + 1}`,
  reasons: [t.turns.findLast((x) => x.kind === 'ruling').text] });

const spoke = (a) => Boolean(String(a?.words ?? '').trim());

/** The record of a matter already ruled, or null where it is new. */
export async function ruledAlready(run, seat, r) {
  const consult = r.verdict === 'consult';
  const matter = consult ? r.consult.question
    : r.verdict === 'return' && said(r.reasons);
  const rulings = ruled(run);
  const channel = consult ? 'approval-consult' : 'approval-return';
  if (!matter || !rulings.length || openOf(run, channel, seat)) return null;
  const positions = rulings.map(shown);
  const ruler = rulings.at(-1).ruler;
  const a = await clearly(run, { kind: 'same', seat: ruler, asker: seat,
    artifact: run.artifact, question: matter, positions },
  (x) => spoke(x) && (x.same === false
    || (x.same === true && Boolean(rulings[x.which - 1]))));
  if (!a.same) return null;
  const had = await clearly(run, { kind: 'have', seat,
    artifact: run.artifact, positions: [...positions, { seat: ruler,
      kind: `same as ruling ${a.which}`, reasons: [a.words] }] }, spoke);
  return { kind: 'ruled-same', seat, ruledBy: ruler,
    ruling: rulings[a.which - 1].id, reasons: [a.words, had.words],
    confirm: had.words };
}
