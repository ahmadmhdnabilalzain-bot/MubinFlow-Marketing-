// The run of the card previews: every card at once; for each, one
// picture and the fact reader; a refusal is a talk
// (card-preview-talk.mjs) of remakes, ruled after three rounds. Every
// part that reaches a model or the network is passed in (`d`):
// { image, ask, model, rasterise? }.
import { keptRefused } from './lift-gate.mjs';
import { recordMade } from './picture-record.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { cardRefs } from './card-preview.mjs';
import { writerModel } from './card-prompt-write.mjs';
import { parseRead, SYSTEM } from './card-preview-read.mjs';
import { wordmarkPng } from './preview-image.mjs';
import { openCall } from './paid-job.mjs';
import { door, talkCard, wayIn } from './card-preview-talk.mjs';
import { attempt, gateAt, handedIn, readEntry, stop }
  from './card-preview-takes.mjs';
import { alone, best, declare, fitting, heldOf, keptSeat, mayBuy,
  noGateRow, noSpentRow, gateRow, gateSaidNo, owed, paidOf, pendingOf,
  print, refusedToo, releasedNote, releases, spentRow }
  from './paid-pictures.mjs';
import { unfinished } from './talk-unfinished.mjs';
import { anyLeftToClock } from './talk-left.mjs';
import { doorSeats, metByWork, takable, talksAt } from './talk-seats.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { talkProblems } from './talks.mjs';
import { held } from './talk-ruling.mjs';
import { waits } from './talk-state.mjs';

export { TRIES } from './paid-pictures.mjs';

/** The reference list of one card: the wordmark, then its screens. */
export async function refBytes(refs, d) {
  const mark = await wordmarkPng(refs.wmFile, d);
  return [{ label: 'wordmark', bytes: mark }, ...refs.screens.map((s) => (
    { label: `screen ${s.id}`, bytes: fs.readFileSync(s.file) }))];
}

/** Writes check.json and returns the card's row. `unjudged`: nothing
 * was judged and nothing sent that could be bought again. */
function fileRow(card, k, reasons, unjudged = false) {
  const row = { ...(unjudged ? { unjudged } : {}),
    ...(k.ruled ? { ruled: true } : {}), card: card.id,
    headline: card.headline,
    outcome: reasons.length ? 'held' : 'passed', reasons,
    rounds: k.rounds, costUsd: Number(k.cost.toFixed(4)),
    seconds: Math.round((Date.now() - k.start) / 1000) };
  writeAtomic(path.join(k.dir, 'check.json'), `${JSON.stringify(
    { ...row, linesRead: k.lines ?? [] }, null, 2)}\n`);
  return row;
}

/** What is drawn of `card` (a picture on file fits only this) and, with
 * that, all it is read against (`readPrint`). */
function printsOf(card, k, i, d) {
  const { headline, lead, firstScreen, look, motion } = card;
  const drawn = print(headline, lead, firstScreen, look, motion, k.refs);
  return { drawn, readPrint: print(drawn, k.facts, k.ids, d.model,
    SYSTEM, writerModel()) };
}

/** The paid ledger of the card, its talks and the seats that keep what
 * they accept. */
function ledgerOf(card, k, d) {
  const talks = path.join(k.out, `talks-${card.id}.json`);
  const answers = path.join(k.out, `answers-${card.id}`);
  k.paid = paidOf(k.out, card.id);
  k.talks = talks;
  k.writer = keptSeat(() => path.join(answers,
    `make-${k.paid.pictures.length + 1}`), d.ask);
  // one reading is one picture's: two alike are still two
  k.reader = keptSeat(() => path.join(answers, `read-${k.reading}`), d.ask,
    (r) => parseRead(r.text, k.ids) !== null);
  // a talk on new bytes asks anew, though its words may be the same
  k.talker = keptSeat(() => path.join(answers,
    `talk-${releases([talks])}-${k.paid.round ?? 1}`), d.ask, takable);
}

/** One card to its row; a crash holds it and keeps what it cost. */
export async function previewCard(card, i, d) {
  return alone(i.out, card.id, () => worked(card, i, d), (why) => ({
    card: card.id, headline: card.headline, outcome: 'held', rounds: 0,
    costUsd: 0, seconds: 0, unjudged: true, reasons: [why] }));
}

/** The card's run, while it is this run's alone. */
async function worked(card, i, d) {
  const dir = path.join(i.out, card.id);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const refs = cardRefs(card, i.order, i.opts);
  const k = { dir, out: i.out, job: i.opts['job-number'] ?? 'preview',
    home: i.home, rowOrder: i.jobNumber ?? i.opts['job-number'] ?? 'preview',
    facts: i.facts, order: i.order.orderId, rounds: 0, cost: 0,
    shown: new Map(),
    root: i.jobsRoot ?? process.env.MF_JOBS_ROOT,
    orderFile: i.orderFile,
    start: Date.now(), ids: refs.screens.map((s) => s.id) };
  k.screenFiles = refs.screens.map((s) => s.file);
  // the writer sees the whole real screens, to choose their crops
  const why = [...refs.reasons, ...(card.planWhy ? [card.planWhy] : [])];
  if (why.length) return fileRow(card, k, why, true);
  let row;
  try {
    k.refs = await refBytes(refs, d);
    Object.assign(k, printsOf(card, k, i, d));
    ledgerOf(card, k, d);
    const amended = i.order.amendments ?? [];
    declare(k.paid, amended.length ? print(amended) : undefined, [k.talks]);
    row = await decided(card, k, d);
  } catch (e) {
    // the row first: a run that dies here is refused and files it again
    if (gateSaidNo(e)) gateRow(gateAt(card, k), e);
    row = failed(card, k, e);
  }
  return told(card, k, d, row);
}

/** The row of a card a failure stopped. */
function failed(card, k, e) {
  if (e.stop) return fileRow(card, k, e.stop, true);
  // a call that was never sent leaves nothing spent, and is tried again
  // a send with no answer is not settled: nothing was judged, no try
  const free = !k.sending || gateSaidNo(e)
    || e.state === 'lost' || openCall(e);
  // a talk the failure left open says so beside it
  return fileRow(card, k, [...openTalk(card, k), `the call failed: ${
    String(e.message)}`], free);
}

const owesPicture = (t) => waits(t) && !held(t);

/** Before the row is returned the Account Manager is told: a held talk
 * has its row, and a held card with no paid picture left has one. */
async function told(card, k, d, row) {
  const store = talksAt(path.join(k.out, `talks-${card.id}.json`));
  const seats = doorSeats(door(card, k, d));
  const at = { root: k.root, dir: k.out,
    job: k.job === 'preview' ? undefined : k.job,
    matter: `preview-makes:${k.job}/card-preview-${card.id}` };
  try {
    await unfinished({ talks: store.talks, save: store.save, dir: k.out,
      order: k.job,
      matter: `the card preview of ${card.id}`,
      // what changes from try to try is a reason, never the name
      note: refusedToo(k.paid),
      // a ruled card waiting on its new picture keeps the talk's row
      of: (t) => !owesPicture(t), rule: seats.rule, have: seats.have,
      ...(k.orderFile && { file: k.orderFile }) });
  } catch (e) {
    if (e.name !== 'TalkHeld') throw e;
    noSpentRow(at);
    return row;
  }
  const gate = k.paid && k.paid.gate?.drawn === k.drawn;
  const spent = k.paid && (gate || !mayBuy(k.paid, k.drawn, [k.talks])
    || (k.paid.verdict && !owed(k.paid, [k.talks])));
  if (row.outcome === 'passed') {
    noSpentRow(at);
    noGateRow(gateAt(card, k));
  }
  // a take the paid door holds has the door's row
  // one row a cause: the waiting talk's row says it and releases it
  if (row.outcome === 'held' && (store.talks.some(owesPicture)
    || await anyLeftToClock(store.talks))) {
    noSpentRow(at);
  } else if (row.outcome === 'held' && spent && !pendingOf(k.paid, k.drawn)
    && !row.reasons.some((r) => /usage refused/.test(r))) {
    spentRow({ ...at, ledger: k.paid.file, why: `the preview of card ${
      card.id} is held, ${gate
  ? 'its prompt was refused twice and a release writes it once more'
  : 'no paid picture is left'}: ${row.reasons.join('; ')}${
  // under a ruling a picture can also be handed in by our team
  !gate && k.paid.verdict ? `. ${wayIn(k.out, card)}` : ''}` });
  }
  return row;
}

/** New bytes under a finished talk are a new matter: their fault is a
 * talk of its own. */
function anew(card, k, paid) {
  if (!k.changed) return;
  const { talks } = talksAt(k.talks);
  if (!talks.length || talks.some((t) => t.state !== 'confirmed')) return;
  paid.round = talks.length + 1;
  paid.save();
}

/** The card's row from its pictures, their talk and any ruling. */
async function decided(card, k, d) {
  const paid = k.paid;
  const mine = () => fitting(paid, k.drawn);
  if (paid.verdict && (paid.verdict.readPrint ?? k.readPrint)
    !== k.readPrint) delete paid.verdict;
  // a picture bought before a stop is read, not bought again; one read
  // against other facts is read again
  for (const p of mine().filter((x) => x.file)) {
    if (p.faults && (p.readPrint ?? k.readPrint) !== k.readPrint) {
      delete p.faults;
    }
    await readEntry(card, k, d, paid, p);
  }
  // a take paid for and not in hand is collected before anything else
  if (pendingOf(paid, k.drawn)) await attempt(card, k, d, paid, []);
  anew(card, k, paid);
  const first = mine().find((p) => p.file)
    ?? await attempt(card, k, d, paid, []);
  if (!first) {
    throw stop(['every paid picture is spent and none ever arrived']);
  }
  if (first.faults.length) {
    const talk = await talkCard(card, k, paid, first, door(card, k, d),
      (more = []) => attempt(card, k, d, paid, [...first.faults, ...more]),
      () => handedIn(card, k, d, paid));
    k.ruled = talk.state === 'confirmed';
  }
  return shownRow(card, k, d, paid, mine);
}

/** The best picture's row. A held card whose release is still open buys
 * that one take first. */
async function shownRow(card, k, d, paid, mine) {
  // a ruling that stands lifts judgement, never what code holds, and only
  // once both sides have confirmed it
  const open = openTalk(card, k);
  const last = lastTalk(card, k);
  // a ruling counts for the bytes it was given on, and no other
  const ruled = (p) => (paid.verdict?.on?.includes(p.print)
    ? paid.verdict : undefined);
  // a ruling that stands, or was taken back, waits for no reader's yes
  if (last?.stands) mine().forEach((p) => delete p.unmet);
  // a picture accepted on the ruling is the card, over any ruling
  const lifted = (p) => p.judged
    || (ruled(p)?.stands && !keptRefused(last));
  const against = (p) => (lifted(p) && !open.length ? heldOf(p)
    : [...open, ...p.faults,
      ...(p.unmet ? ['the reader has not passed it on the ruling'] : []),
      ...(ruled(p) && !p.judged ? [`ruled: ${ruled(p).words}`] : [])]);
  let shown = mine().findLast((p) => p.judged) ?? best(mine());
  if (against(shown).length && owed(paid, [k.talks])) {
    const take = await attempt(card, k, d, paid, against(shown), true);
    if (take && !take.faults.length) shown = take;
  }
  const png = path.join(k.dir, 'preview.png');
  writeAtomic(png, k.shown.get(shown.file));
  recordMade(png, shown);
  const why = shown.released && !shown.faults.length && !open.length
    ? [] : against(shown);
  const note = why.length && releasedNote(paid);
  if (note) why.push(note);
  if (why.length && paid.verdict && !mayBuy(paid, k.drawn, [k.talks])) {
    why.push('no paid try is left, so no new picture was made');
  }
  if (!why.length) {
    const store = talksAt(k.talks);
    await metByWork(store.talks, store.save,
      'New work came on the ruling: the reader passed it.');
  }
  // closed before the pass is filed: no row outlives it
  paid.passed = !why.length;
  paid.save();
  if (paid.passed) {
    await told(card, k, d, { outcome: 'passed', reasons: [] });
  }
  if (!why.length && owed(paid, [k.talks])) {
    paid.taken = (paid.taken ?? 0) + 1;
    paid.save();
  }
  return fileRow(card, k, why);
}

const talksOfCard = (card, k) => talksAt(path.join(k.out,
  `talks-${card.id}.json`)).talks;
const lastTalk = (card, k) => talksOfCard(card, k).at(-1);

const openTalk = (card, k) => {
  const talks = talksOfCard(card, k);
  return talks.some((t) => t.state !== 'confirmed') ? talkProblems(talks) : [];
};

/** All cards in parallel, then summary.json. */
export async function runCardPreviews(cards, i, d) {
  const rows = await Promise.all(cards.map((c) => previewCard(c, i, d)));
  const summary = { passed: rows.filter((r) => r.outcome === 'passed')
    .length, total: rows.length, costUsd: Number(rows.reduce((a, r) => a
      + r.costUsd, 0).toFixed(4)), cards: rows };
  writeAtomic(path.join(i.out, 'summary.json'),
    `${JSON.stringify(summary, null, 2)}\n`);
  return summary;
}
