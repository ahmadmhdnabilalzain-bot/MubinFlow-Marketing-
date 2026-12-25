// The copy-review channel (org/talk-channels.json). Every page sent back
// is one talk of the step: the writer answers with the new pages, the
// director reads them against their own named faults, all in one call,
// and confirms only when none is left.
import fs from 'node:fs';
import path from 'node:path';
import { namedFaults, verdictsOf } from './copy-faults.mjs';
import { dirOf } from './make-util.mjs';
import { settle, talkProblems } from './talks.mjs';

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

/** The director's own reading of the pages sent back. */
async function reading(record, next, io) {
  const sent = Object.keys(record.open).map((n) => next[pick(next, n)]);
  const said = await io.confirm(sent, record.open, record.refused);
  const left = verdictsOf(said, sent, record.open)
    .filter((r) => r.open.length + r.added.length > 0);
  record.open = Object.fromEntries(left.map((r) => [r.name,
    { points: record.open[r.name].points,
      faults: [...r.open, ...r.added] }]));
  return { settled: left.length === 0, words: said };
}

/** Runs the step's talk to its confirmation. `record.open`: the pages
 * sent back and their faults; `next`: every page as it now stands. */
// a new fault on a new version is a further round: the third is ruled
const PAGE_ROUNDS = 3;
const spent = (record) => Object.keys(record.open ?? {}).some((name) =>
  record.sentBack.filter((n) => n === name).length >= PAGE_ROUNDS);

export async function copyTalk(record, next, io) {
  const waiting = record.talks.find((t) => t.state !== 'confirmed');
  if (Object.keys(record.open).some((n) => pick(next, n) < 0)) {
    throw new Error('review: a page with an open talk was not named: '
      + Object.keys(record.open).join(', '));
  }
  await settle(record.talks, {
    id: waiting?.id ?? `copy-review:${record.talks.length + 1}`,
    channel: 'copy-review', opener: DIRECTOR, answerer: WRITER,
    spent: spent(record),
    about: JSON.stringify(record.open),
    answer: JSON.stringify(Object.keys(record.open).map((n) =>
      record.refused[n] ?? next[pick(next, n)])),
    read: () => reading(record, next, io),
    again: () => mend(record, next, io),
    rule: async (t) => {
      const words = await io.rule(t.ruler, JSON.stringify({ turns: t.turns,
        faults: record.open }));
      await mend(record, next, io, `The ruling, which you follow: ${words}`);
      return words;
    },
    have: (who, t) => io.have(who, `--- the ruling ---\n${t.answer}`),
    save: () => io.save?.(record, next),
  });
}

/** Why the order's copy still waits for its review talk; [] when not. */
export function copyReviewProblems(orderFile) {
  const file = path.join(dirOf(orderFile), 'docs',
    'website-copy-pages-review.json');
  return fs.existsSync(file)
    ? talkProblems(JSON.parse(fs.readFileSync(file, 'utf8')).talks) : [];
}
