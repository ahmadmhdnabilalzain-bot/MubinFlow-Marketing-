// The copy-review channel (org/talk-channels.json). Every page sent back
// is one talk of the step: the writer answers with the new pages, the
// director reads them against their own named faults, all in one call,
// and confirms only when none is left.
import { liftSeat } from './talk-seats.mjs';
import { stillHolds } from './talk-state.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { namedFaults, verdictsOf } from './copy-faults.mjs';
import { dirOf } from './make-util.mjs';
import { atHome } from './talk-home.mjs';
import { onNewWork } from './talk-ruling.mjs';
import { askerCheck, checked } from './talk-seat.mjs';
import { RULE_ASK, settle, talkProblems, unsettled } from './talks.mjs';
import { unasked, unlifted } from './talk-state.mjs';

const DIRECTOR = 'creative-director';
const WRITER = 'copywriter';

/** The writer's own refusal of its answer (site-seat); anything else is
 * a failure of the run. */
const REFUSED = /still wrong after \d+ repairs/;

/** One page back to its writer: the page as it now stands, and why the
 * writer refused its own text, if it did. */
export async function sendBack(page, why, rewrite) {
  try { return { page: await rewrite(page.name, why) }; } catch (e) {
    if (!REFUSED.test(e.message)) throw e;
    return { page, refused: e.message };
  }
}

/** The faults one row of a review leaves its page with. */
export function askedOf(row, base) {
  if (base) {
    return { points: base[row.name].points,
      faults: [...row.open, ...row.added] };
  }
  const faults = namedFaults(row.reasons);
  const list = faults.length ? faults : [row.reasons];
  return { points: (100 - row.score) / list.length, faults: list };
}

const pick = (pages, name) => pages.findIndex((p) => p.name === name);

/** The writer writes every page still open again, for `why`. */
async function mend(record, next, io, why = '') {
  for (const [name, { faults }] of Object.entries(record.open)) {
    const i = pick(next, name);
    const got = await sendBack(next[i], `${faults.join(' ')} ${why}`.trim(),
      io.rewrite);
    next[i] = got.page;
    if (got.refused) record.refused[name] = got.refused;
    else delete record.refused[name];
    io.save?.(record, next);
  }
  return JSON.stringify(Object.keys(record.open).map((name) =>
    record.refused[name] ?? next[pick(next, name)]));
}

const same = (a) => a.replace(/\s+/g, ' ').trim().toLowerCase();

/** Whether a ruling has settled this fault of this page. */
export const isSettled = (record, page, fault) => (record.settled ?? [])
  .some((s) => s.page === page && same(s.fault) === same(fault));

/** Once a talk holds its ruling, the faults it was about are settled: kept
 * in full here, since a talk's question is cut short. A "stands" that
 * lifted nothing settles none: a fault that survives is read again. */
function noteSettled(record, id) {
  const t = record.talks.find((x) => x.id === id);
  if (!t?.turns.some((x) => x.kind === 'ruling') || unlifted(t)
    || unasked(t)) return;
  for (const [page, { faults }] of Object.entries(record.open)) {
    for (const fault of faults) {
      if (!isSettled(record, page, fault)) {
        record.settled.push({ page, fault });
      }
    }
    delete record.rounds[page];
  }
}

/** The director's words on the pages sent back. */
const sent = (record, next) => Object.keys(record.open)
  .map((n) => next[pick(next, n)]);
const heard = (record, next, io) => io.confirm(sent(record, next),
  record.open, record.refused);

/** What those words settle; the faults still open stay on the record. */
function judged(record, next, said) {
  const pages = sent(record, next);
  const left = verdictsOf(said, pages, record.open)
    .filter((r) => r.open.length + r.added.length > 0);
  record.open = Object.fromEntries(left.map((r) => [r.name,
    { points: record.open[r.name].points,
      faults: [...r.open, ...r.added] }]));
  return { settled: left.length === 0, words: said };
}

/** The director's own reading of the pages sent back. */
const reading = async (record, next, io) => judged(record, next,
  await heard(record, next, io));

/** The director's own yes to the pages made on the ruling. Words that
 * give no verdict are silence, asked again; a failed call is the run's. */
const passes = (record, next, io, save) => (t) => askerCheck(t,
  async () => {
    const said = await heard(record, next, io);
    try { return JSON.stringify(judged(record, next, said)); }
    catch { return ''; }
  }, {}, save);

/** Runs the step's talk to its confirmation. `record.open`: the pages
 * sent back and their faults; `next`: every page as it now stands. */
// a new fault on a new version is a further round: the third is ruled
const PAGE_ROUNDS = 3;
const spent = (record) => Object.keys(record.open ?? {}).some((name) =>
  record.rounds?.[name] >= PAGE_ROUNDS);

export async function copyTalk(record, next, io) {
  const waiting = stillHolds(record.talks)[0];
  if (Object.keys(record.open).some((n) => pick(next, n) < 0)) {
    throw new Error('review: a page with an open talk was not named: '
      + Object.keys(record.open).join(', '));
  }
  record.settled ??= [];
  record.rounds ??= {};
  if (io.home) atHome(record.talks, io.home);
  const id = waiting?.id ?? `copy-review:${record.talks.length + 1}`;
  const save = () => {
    noteSettled(record, id);
    io.save?.(record, next);
  };
  await settle(record.talks, { id,
    channel: 'copy-review', opener: DIRECTOR, answerer: WRITER,
    spent: spent(record),
    about: JSON.stringify(record.open),
    material: () => JSON.stringify(Object.keys(record.open).map((n) =>
      record.refused[n] ?? next[pick(next, n)])),
    answer: JSON.stringify(Object.keys(record.open).map((n) =>
      record.refused[n] ?? next[pick(next, n)])),
    read: () => reading(record, next, io),
    again: () => mend(record, next, io),
    rule: async (t) => {
      return io.rule(t.ruler, `${JSON.stringify({ turns: t.turns,
        faults: record.open })}\n${RULE_ASK}`);
    },
    // the ruling is acted on only where a page sent back came out new and
    // the director, reading it, says so
    act: checked(onNewWork(() => JSON.stringify(Object.keys(record.open)
      .map((n) => next[pick(next, n)])), async (order) => {
      await mend(record, next, io, `The ruling, which you follow: ${order}`);
    }, { free: true }), passes(record, next, io, save)),
    have: (who, t) => io.have(who, `--- the ruling ---\n${t.answer}`),
    lift: liftSeat((seat, task) => io.rule(seat, task)),
    save,
  });
}

/** Why the order's copy still waits for its review talk; [] when not. */
export function copyReviewProblems(orderFile) {
  const file = path.join(dirOf(orderFile), 'docs',
    'website-copy-pages-review.json');
  return fs.existsSync(file)
    ? talkProblems(JSON.parse(fs.readFileSync(file, 'utf8')).talks) : [];
}
