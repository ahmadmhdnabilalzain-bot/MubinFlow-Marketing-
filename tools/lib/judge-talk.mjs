// The talk between a judging seat and the maker of what it judges, by the
// one rule of talks.mjs. Each version is read by the opener: passing it
// confirms, faulting it asks again. The new version comes from `remake`
// in the same run, or from a later run where `remake` is left out. After
// three rounds the manager above both rules, by its own seat and pack,
// whether the work goes on, and both sides confirm having the ruling.
import { agentSeat, upSeats as sharedSeats } from './talk-seats.mjs';
import { LATER, settle } from './talks.mjs';

export { talksAt } from './talk-seats.mjs';

/** What a ruling of these talks must answer. */
export const RULE_FORM = ' stands true: the work goes on as it stands; '
  + 'stands false: it stops and goes to our own team.';
/** A fact of code, filed as an event: nobody's words. */
const AGAIN = 'The work was made again.';

/** The ruler's and the sides' moves. `say(agent, { model, system, task })`
 * is one call of that agent's seat and gives its words back. */
export function upSeats(say) {
  const seats = sharedSeats(async (agent, task, channel) => say(agent,
    { ...await agentSeat(agent), task, channel }), RULE_FORM);
  // nothing is remade on such a ruling: the caller stops the work
  return { ...seats, act: null };
}

/** One seat call over the metered door, for a tool run with no order. */
export const meteredSay = ({ job, step, root, door,
  service = 'website' }) => async (agent, c) => {
  const { withUsage } = await import('./usage.mjs');
  const call = door ?? (await import('./claude-ask.mjs')).claudeAsk;
  const r = await withUsage({ job, step, role: agent, root, service },
    () => call({ ...c, step: 'review' }));
  return r.text;
};

/** Thrown by a `remake` with no try left: the manager rules now. */
export class TriesSpent extends Error {}

/** True where the talk ended in a ruling to stop. */
export const ruledStop = (t) => t?.stands === false;

/** The latest talk under `base`, or undefined. */
export const latestTalk = (talks, base) => (talks ?? []).findLast((t) =>
  t.id === base || t.id.startsWith(`${base}#`));

/** The id of the talk to run: the unfinished one, else a new one. */
function nextId(talks, base) {
  const had = latestTalk(talks, base);
  if (!had) return base;
  if (had.state !== 'confirmed') return had.id;
  const n = talks.filter((t) => t.id === base
    || t.id.startsWith(`${base}#`)).length;
  return `${base}#${n + 1}`;
}

/** Runs the talk as far as it can go now and gives it back. A ruling to
 * stop is final for its points: no new talk is opened over it. `look()` ->
 * { settled, words } is the opener's reading of the version that stands;
 * `up` is upSeats(). */
export async function judgeTalk(talks, { base, look, remake, up, handed,
  atOpen, reopen, ...spec }) {
  const had = latestTalk(talks, base);
  // `reopen`: the caller holds points no ruling has seen
  if (!reopen && had?.state === 'confirmed' && ruledStop(had)) return had;
  const id = nextId(talks, base);
  // a later run brings the new version of a talk left open
  let arrived = talks.find((t) => t.id === id)?.state === 'open';
  const again = async () => {
    // a maker that says nothing may hand back the fact as { event }
    if (remake) return (await remake()) || { event: AGAIN };
    if (!arrived) return LATER;
    arrived = false;
    return handed ? { event: handed } : AGAIN;
  };
  // what is judged was handed over: the maker may hand over a new one
  const whole = { handedOver: true, ...spec, ...up, id, handed: atOpen,
    read: look, again };
  try { return await settle(talks, whole); } catch (e) {
    if (!(e instanceof TriesSpent)) throw e;
    return settle(talks, { ...whole, spent: true });
  }
}
