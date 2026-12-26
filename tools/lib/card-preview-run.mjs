// The run of the card previews: every card at once; for each, one
// picture and the fact reader; a refusal is a talk
// (card-preview-talk.mjs) of remakes, ruled after three rounds. Every
// part that reaches a model or the network is passed in (`d`):
// { image, ask, model, rasterise? }.
import { recordMade } from './picture-record.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { cardRefs } from './card-preview.mjs';
import { briefOf, cropOf, recordFaults, recordPath, writePrompt,
} from './card-prompt-write.mjs';
import { judgedFaults, parseRead, readFaults, readerTask, smallOf, SYSTEM }
  from './card-preview-read.mjs';
import { wordmarkPng } from './preview-image.mjs';
import { openCall } from './paid-job.mjs';
import { door, talkCard } from './card-preview-talk.mjs';
import { alone, best, bought, declare, fitting, gated, heldOf, keptSeat,
  mayBuy, noGateRow, refile,
  noSpentRow, gateRow, gateSaidNo, owed, paidOf,
  pendingOf, print, refusedToo, refusedWork, releasedNote, refuseGate,
  releases, spentRow }
  from './paid-pictures.mjs';
import { unfinished } from './talk-unfinished.mjs';
import { doorSeats, metByWork, takable } from './talk-seats.mjs';
import { writerModel } from './card-prompt-write.mjs';
import { talksAt } from './talk-seats.mjs';
import { talkProblems } from './talks.mjs';

export { TRIES } from './paid-pictures.mjs';

/** The reference list of one card: the wordmark, then its screens. */
export async function refBytes(refs, d) {
  const mark = await wordmarkPng(refs.wmFile, d);
  return [{ label: 'wordmark', bytes: mark }, ...refs.screens.map((s) => (
    { label: `screen ${s.id}`, bytes: fs.readFileSync(s.file) }))];
}

/** The reading of one picture: an answer that cannot be read is kept in
 * unread.txt and asked once more of the same picture. */
async function readPicture(card, k, d, small) {
  // the real files beside the picture (4yh)
  const files = [small, ...named(k.sent)];
  for (let n = 0; n < 2; n += 1) {
    const r = await k.reader({ channel: 'picture-judge',
      model: d.model, system: SYSTEM,
      task: readerTask(k.facts, k.ids), files, step: 'review',
      card: card.id });
    k.cost += r.costUsd ?? 0;
    k.said = r.text;
    const read = parseRead(r.text);
    if (read) return read;
    fs.appendFileSync(path.join(k.dir, 'unread.txt'), `${r.text}\n`);
  }
  return null;
}

/** The written prompt and the references its crops give. The writer
 * sees the whole real screens, to choose its crops. */
async function written(card, k, d, fix, no) {
  const screens = k.ids.map((id, n) => ({ name: `screen-${id}${
    path.extname(k.screenFiles[n])}`,
    bytes: fs.readFileSync(k.screenFiles[n]) }));
  const files = [...screens, ...no?.files ?? []];
  const faults = no ? [...fix, no.text] : fix;
  const got = await writePrompt(card, briefOf(card, k.facts, k.ids), {
    ask: k.writer, cost: (c) => { k.cost += c; },
    keep: (e) => fs.appendFileSync(path.join(k.dir, 'drafts.jsonl'),
      `${JSON.stringify(e)}\n`) }, files, faults);
  if (got.faults) return got;
  return { ...got, refs: await cropsOf(k, got.crops) };
}

/** The next picture while one may be bought (null where none may), or
 * the take still out: its prompt written, the picture filed, and read.
 * Without a sound record of its prompt no picture is bought. Under a
 * ruling, or as a release's take, the writer is given the refused work. */
async function attempt(card, k, d, paid, fix, forced) {
  const out = pendingOf(paid, k.drawn);
  const w = out ? await again(k, out) : await fresh(card, k, d, paid, fix,
    forced);
  if (!w) return null;
  // the record its writer filed is this process's to file again
  if (out) refile(out);
  k.sent = w.refs;
  k.sending = true;
  const img = await bought(paid, { drawn: k.drawn, prompt: w.prompt, forced,
    talks: [k.talks], name: (n) => `${card.id}-picture-${n}.png`,
    keep: w.keep }, (take) => d.image({ prompt: take.prompt, refs: w.refs,
    planId: take.planId,
    place: `website preview, card ${card.id}, take ${take.to
      .match(/(\d+)\.png$/)[1]}`,
    work: `preview/${k.order}/${card.id}/${take.to}` }));
  k.sending = false;
  if (!img) return null;
  noGateRow(gateAt(card, k));
  k.rounds += 1;
  k.cost += img.costUsd ?? 0;
  return readEntry(card, k, d, paid, img.entry);
}

/** The references of a take still out, as it was sent. */
const again = async (k, take) => ({ prompt: take.prompt, keep: {},
  refs: await cropsOf(k, take.crops) });

const cropsOf = async (k, crops) => [k.refs[0], ...await Promise.all(k.ids
  .map(async (id, n) => ({ label: `screen ${id}`, bytes: await cropOf(
    k.screenFiles[n], crops.find((c) => c.screen === id).box) })))];

/** A new take's written prompt and references; null where none may be. */
async function fresh(card, k, d, paid, fix, forced) {
  const no = gated(paid, k.drawn, [k.talks]);
  // with a picture to show, the talk goes on without a further one
  if (no && !fitting(paid, k.drawn).some((p) => p.file)) throw stop(no);
  if (no || !mayBuy(paid, k.drawn, [k.talks])) return null;
  const last = (paid.verdict || forced)
    && fitting(paid, k.drawn).filter((p) => p.file).at(-1);
  const w = await written(card, k, d, fix, last && refusedWork(paid, last));
  const faults = w.faults ?? recordFaults(w.record, w.prompt);
  if (faults.length) {
    k.writer.drop();
    refuseGate(paid, k.drawn, faults);
    throw stop(faults);
  }
  fs.writeFileSync(recordPath(k.dir), `${JSON.stringify(w.record,
    null, 2)}\n`);
  fs.appendFileSync(path.join(k.dir, 'prompt.txt'),
    `=== picture ${paid.pictures.length + 1} ===\n${w.prompt}\n`);
  return { prompt: w.prompt, refs: w.refs, keep: { crops: w.crops,
    record: w.record, planId: w.record.writerCallId ?? card.planId } };
}

const stop = (why) => Object.assign(new Error(why.join('; ')),
  { stop: why });

const printOf = (bytes) => crypto.createHash('sha256').update(bytes)
  .digest('hex');

/** A filed picture's reading, made once for the bytes shown to the
 * reader; other bytes are read anew. Unread, the card stops with the
 * picture standing, to be read again. */
async function readEntry(card, k, d, paid, entry) {
  const png = fs.readFileSync(path.join(k.out, entry.file));
  const seen = printOf(png);
  // the card shows these bytes, whatever the file holds later
  k.shown.set(entry.file, png);
  if (entry.faults && entry.print === seen) return entry;
  // bytes changed since they were judged: no yes given on them holds
  if (entry.print && entry.print !== seen) k.changed = true;
  k.sent ??= k.refs;
  k.reading = entry.file;
  const read = await readPicture(card, k, d, smallOf(png));
  if (read === null) throw stop(['the reader gave no readable answer']);
  k.lines = read.lines;
  const faults = readFaults(read, card, k.facts, k.ids);
  const judged = new Set(judgedFaults(read, k.ids));
  Object.assign(entry, { said: k.said, faults,
    held: faults.filter((f) => !judged.has(f)), readPrint: k.readPrint,
    print: seen });
  paid.save();
  return entry;
}

/** The references as files a model is shown. */
const named = (refs) => refs.map((r, n) => ({ bytes: r.bytes,
  name: n === 0 ? 'logo.png' : `${r.label.replace(' ', '-')}.png` }));

/** Writes check.json and returns the card's row. `unjudged`: nothing
 * was judged and nothing sent that could be bought again. */
function fileRow(card, k, reasons, unjudged = false) {
  const row = { ...(unjudged ? { unjudged } : {}),
    ...(k.ruled ? { ruled: true } : {}), card: card.id,
    headline: card.headline,
    outcome: reasons.length ? 'held' : 'passed', reasons,
    rounds: k.rounds, costUsd: Number(k.cost.toFixed(4)),
    seconds: Math.round((Date.now() - k.start) / 1000) };
  fs.writeFileSync(path.join(k.dir, 'check.json'), `${JSON.stringify(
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
    (r) => parseRead(r.text) !== null);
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
    facts: i.facts, order: i.order.orderId, rounds: 0, cost: 0,
    shown: new Map(),
    root: i.jobsRoot ?? process.env.MF_JOBS_ROOT,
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

/** Where the gate's row of a card lies. */
const gateAt = (card, k) => ({ root: k.root, dir: k.out,
  job: k.job === 'preview' ? undefined : k.job, piece: card.id });

/** The row of a card a failure stopped. */
function failed(card, k, e) {
  if (e.stop) return fileRow(card, k, e.stop, true);
  // a call that was never sent leaves nothing spent, and is tried again
  const free = !k.sending || gateSaidNo(e)
    || openCall(e);
  // a talk the failure left open says so beside it
  return fileRow(card, k, [...openTalk(card, k), `the call failed: ${
    String(e.message)}`], free);
}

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
      matter: `the card preview of ${card.id}${refusedToo(k.paid)}`,
      of: () => true, rule: seats.rule, have: seats.have });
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
  if (row.outcome === 'held' && spent && !pendingOf(k.paid, k.drawn)
    && !row.reasons.some((r) => /usage refused/.test(r))) {
    spentRow({ ...at, ledger: k.paid.file, why: `the preview of card ${
      card.id} is held, ${gate
  ? 'its prompt was refused twice and a release writes it once more'
  : 'no paid picture is left'}: ${row.reasons.join('; ')}` });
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
      (more = []) => attempt(card, k, d, paid, [...first.faults, ...more]));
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
  // a ruling counts for the bytes it was given on, and no other
  const ruled = (p) => (paid.verdict?.on?.includes(p.print)
    ? paid.verdict : undefined);
  const against = (p) => (ruled(p)?.stands && !open.length ? heldOf(p)
    : [...open, ...p.faults,
      ...(ruled(p) ? [`ruled: ${ruled(p).words}`] : [])]);
  let shown = best(mine());
  if (against(shown).length && owed(paid, [k.talks])) {
    const take = await attempt(card, k, d, paid, against(shown), true);
    if (take && !take.faults.length) shown = take;
  }
  const png = path.join(k.dir, 'preview.png');
  fs.writeFileSync(png, k.shown.get(shown.file));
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

const openTalk = (card, k) => {
  const { talks } = talksAt(path.join(k.out, `talks-${card.id}.json`));
  return talks.some((t) => t.state !== 'confirmed') ? talkProblems(talks) : [];
};

/** All cards in parallel, then summary.json. */
export async function runCardPreviews(cards, i, d) {
  const rows = await Promise.all(cards.map((c) => previewCard(c, i, d)));
  const summary = { passed: rows.filter((r) => r.outcome === 'passed')
    .length, total: rows.length, costUsd: Number(rows.reduce((a, r) => a
      + r.costUsd, 0).toFixed(4)), cards: rows };
  fs.writeFileSync(path.join(i.out, 'summary.json'),
    `${JSON.stringify(summary, null, 2)}\n`);
  return summary;
}
