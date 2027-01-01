// The concept-judge talks (org/talk-channels.json): what the distinctness
// judge or the creative director faulted, the maker makes again, and only
// the same seat's reading of the new version confirms.
import { keptRefused } from './lift-gate.mjs';
import { orderText } from './ruled-order.mjs';
import { ruledText, sentBack, stillHolds, unsettled }
  from './talk-state.mjs';
import { unfinished } from './talk-unfinished.mjs';
import { readOrderFile } from './hand-edit.mjs';
import { fileHeld } from './held-file.mjs';
import path from 'node:path';
import { claudeAsk } from './claude-ask.mjs';
import { stampTalk } from './media-talk.mjs';
import { doorSeats, filedAs, laterAnswer, settleSoFar, spokeOf, talkFor,
  wasRuled } from './talk-seats.mjs';
import { alike, ruledWork } from './talk-baseline.mjs';
import { withUsage } from './usage.mjs';

const MAKER = 'creative-director';
const RULING = ' stands true: the document stands; stands false: it '
  + 'is not filed).';
const UNLIKE = /the judge rates the difference/;

/** The judgement's gate faults without the distinctness judge's own,
 * for the version a ruling let stand on them. */
export const liftRuled = (c, faults) => (
  c.lifted === c.doc.record.envelope.version
    ? faults.filter((f) => !UNLIKE.test(f)) : faults);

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

/** Only the confirmation a ruled talk still misses is asked, before
 * anything is made or reviewed again and after the talk's own round. The
 * refusal where it stays missing; the helper files and removes its row. */
export async function heldBefore(c, base, deps, before = false) {
  const { rule, have, lift } = doorSeats(door(base, deps), RULING);
  try {
    for (const name of Object.keys(MATTERS)) {
      const matter = `${base.job}/concept-${name}`;
      await unfinished({ talks: c.talks.talks, save: c.talks.save,
        order: c.order.jobNumber ?? base.job,
        matter, file: c.orderFile, channel: 'concept-judge', rule, have,
        // `before` the run's round, a released talk is left to it, which
        // seats the maker; after it, one still unacted holds
        of: (t) => t.channel === 'concept-judge' && !(before && sentBack(t))
          && t.id.split(/[:#]/).includes(matter), lift });
    }
  } catch (e) {
    if (!e.held) throw e;
    return `make-talk-held: ${e.message}`;
  } finally {
    sameRows(c, `${base.job}/concept-`);
  }
  return undefined;
}

/** Held is never silent: a run the ruling refuses files the talk's row
 * itself, at once. It goes by the talk's id, which is what a release
 * reopens and what the helper keeps or takes away on the next run. */
export function fileRuledOut(c, base) {
  const t = c.talks.talks.findLast((x) => x.stands === false
    && x.id.startsWith(`${base.job}/concept-`));
  if (!t) return;
  fileHeld(c.orderFile, { order: c.order.jobNumber ?? base.job,
    matter: t.id, talk: t.id, owner: 'talk', seat: t.to,
    why: `${t.id} is held: the ruling refuses this document` });
  sameRows(c, `${base.job}/concept-`);
}

/** The order in memory takes these matters' held rows as the file now has
 * them, so that writing it later brings back none that was taken away. */
function sameRows(c, prefix) {
  const mine = (r) => r.kind === 'held' && r.matter?.startsWith(prefix);
  const rows = [
    ...(c.order.approvals ?? []).filter((r) => !mine(r)),
    ...(readOrderFile(c.orderFile).approvals ?? []).filter(mine)];
  if (rows.length || c.order.approvals) c.order.approvals = rows;
}

/** Ruled against: the maker makes the document again under the ruling; the
 * same document again is no act. */
const ruledRework = (c, remake) => {
  if (!remake) return null;
  const body = () => c.doc.record.body;
  // what the ruling was made on, filed before the maker is asked: a
  // run that stops after the new document must not buy it again
  const on = (t) => (t.ruledOn?.on === ruledText(t) ? t.ruledOn.body
    : undefined);
  const unread = (t) => on(t) !== undefined && !alike(on(t), body());
  const act = (order, t) => ruledWork({
    before: () => on(t) ?? body(), now: body,
    make: async () => {
      if (unread(t)) return;
      t.ruledOn = { on: ruledText(t), body: structuredClone(body()) };
      await c.talks.save();
      await remake(`The ruling to follow: ${order}`);
    },
  })(order, t);
  return Object.assign(act, { counted: true, free: true, unread });
};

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
  const seats = { ...doorSeats(door(base, deps), RULING),
    act: ruledRework(c, deps.remake) };
  return settleSoFar(c.talks.talks, { id, channel: 'concept-judge',
    opener: m.opener ?? c.seat, answerer: MAKER, save: c.talks.save,
    material: () => JSON.stringify(j),
    // the manager is shown the verdict; the maker's work is the document
    refused: () => JSON.stringify(c.doc.record.body),
    about: open ? undefined : said, fact: filedAs(version, file),
    // content: the words of the call that was read, else the seat is asked
    read: async (t) => {
      if (faults.length) return { settled: false, words: said };
      const own = m.passed?.(j);
      return own ? { settled: true, words: own } : seats.reread(t);
    },
    again: laterAnswer(version, file, answers), ...seats });
}

/** Moves the matters this judgement touches. { accept }, { reject } or
 * { remade } where a ruling has ended one; else nothing. */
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
      stillHolds(talks)[0] ?? talks.at(-1));
  }
  return up;
}

async function hearMatters(c, j, base, deps) {
  for (const name of Object.keys(MATTERS)) {
    // the version judged: a ruled remake files a later one as it goes
    const { version } = c.doc.record.envelope;
    const t = await hearOne(c, j, name, base, deps);
    // a ruling is on the version it was made on, not on a later one
    if (j.approved || !wasRuled(t) || t.state !== 'confirmed'
      || !spokeOf(t, version)) continue;
    const ruling = orderText(t);
    if (keptRefused(t, { file: c.orderFile,
      job: c.order.jobNumber ?? base.job })) return { reject: ruling };
    if (t.stands !== false) return { accept: true };
    return t.acted ? { remade: true } : { reject: ruling };
  }
  return null;
}
