// The run of the card previews: every card at once; for each, one
// picture and the fact reader; a refusal is a talk
// (card-preview-talk.mjs) of remakes, ruled after three rounds. Every
// part that reaches a model or the network is passed in (`d`):
// { image, ask, model, rasterise? }.
import { AGAIN } from './strict-answer.mjs';
import { recordMade } from './picture-record.mjs';
import { askRead, Unreadable } from './unread-ask.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { cardRefs } from './card-preview.mjs';
import { briefOf, cropOf, recordFaults, recordPath, writePrompt,
} from './card-prompt-write.mjs';
import { judgedFaults, parseRead, readFaults, readerTask, smallOf, SYSTEM }
  from './card-preview-read.mjs';
import { wordmarkPng } from './preview-image.mjs';
import { openCall } from './paid-job.mjs';
import { READER, talkCard } from './card-preview-talk.mjs';
import { best, bought, heldOf, paidOf, TRIES } from './card-preview-paid.mjs';
import { talksAt } from './talk-seats.mjs';
import { talkProblems } from './talks.mjs';
import { writeAtomic } from './atomic-write.mjs';

export { TRIES };

/** The reference list of one card: the wordmark, then its screens. */
export async function refBytes(refs, d) {
  const mark = await wordmarkPng(refs.wmFile, d);
  return [{ label: 'wordmark', bytes: mark }, ...refs.screens.map((s) => (
    { label: `screen ${s.id}`, bytes: fs.readFileSync(s.file) }))];
}

/** The reading of one picture: an answer that cannot be read is kept in
 * unread.txt and the same picture is asked again, up to the held row that
 * the order's clock wakes (unread-ask.mjs). */
async function readPicture(card, k, d, small) {
  // the real files beside the picture (4yh)
  const files = [small, ...named(k.sent)];
  const ask = async (again) => {
    const task = readerTask(k.facts, k.ids);
    const r = await d.ask({ channel: 'picture-judge',
      model: d.model, system: SYSTEM,
      task: again ? `${task}\n\n${AGAIN}` : task, files, step: 'review',
      card: card.id });
    k.cost += r.costUsd ?? 0;
    k.said = r.text;
    const read = parseRead(r.text, k.ids);
    if (read) return read;
    fs.appendFileSync(path.join(k.dir, 'unread.txt'), `${r.text}\n`);
    throw new Unreadable('not the lists asked');
  };
  try {
    // the row lies under the order, wherever the pictures are put
    return (await askRead({ root: k.home ?? k.out, order: k.order, ask,
      matter: `${k.job}/unread-card-${card.id}`, seat: READER,
      read: (value) => ({ kind: 'passed', value }) })).value;
  } catch (e) {
    if (e.held) throw stop([e.message]);
    throw e;
  }
}

/** The written prompt and the references its crops give. The writer
 * sees the whole real screens, to choose its crops. */
async function written(card, k, d, fix) {
  const screens = k.ids.map((id, n) => ({ name: `screen-${id}${
    path.extname(k.screenFiles[n])}`,
    bytes: fs.readFileSync(k.screenFiles[n]) }));
  const got = await writePrompt(card, briefOf(card, k.facts, k.ids), {
    ask: d.ask, cost: (c) => { k.cost += c; },
    keep: (e) => fs.appendFileSync(path.join(k.dir, 'drafts.jsonl'),
      `${JSON.stringify(e)}\n`) }, screens, fix);
  if (got.faults) return got;
  const refs = [k.refs[0], ...await Promise.all(k.ids.map(async (id, n) => ({
    label: `screen ${id}`, bytes: await cropOf(k.screenFiles[n],
      got.crops.find((c) => c.screen === id).box) })))];
  return { ...got, refs };
}

/** The next picture while one may be bought (null once both are): its
 * prompt written, the picture filed, and read. Without a sound record of
 * its prompt no picture is bought. */
async function attempt(card, k, d, paid, fix) {
  if (paid.pictures.length >= TRIES) return null;
  const w = await written(card, k, d, fix);
  const faults = w.faults ?? recordFaults(w.record, w.prompt);
  if (faults.length) throw stop(faults);
  writeAtomic(recordPath(k.dir), `${JSON.stringify(w.record,
    null, 2)}\n`);
  fs.appendFileSync(path.join(k.dir, 'prompt.txt'),
    `=== picture ${paid.pictures.length + 1} ===\n${w.prompt}\n`);
  k.sent = w.refs;
  k.sending = true;
  const img = await bought(paid, k.out, card, w.prompt, () => d.image({
    prompt: w.prompt, refs: w.refs,
    planId: w.record.writerCallId ?? card.planId }));
  k.sending = false;
  if (!img) return null;
  k.rounds += 1;
  k.cost += img.costUsd ?? 0;
  return readEntry(card, k, d, paid, img.entry);
}

const stop = (why) => Object.assign(new Error(why.join('; ')),
  { stop: why });

/** A filed picture's reading, made once; unread, the card stops with
 * the picture standing, to be read again. */
async function readEntry(card, k, d, paid, entry) {
  if (entry.faults) return entry;
  const png = fs.readFileSync(path.join(k.out, entry.file));
  k.sent ??= k.refs;
  const read = await readPicture(card, k, d, smallOf(png));
  k.lines = read.lines;
  const faults = readFaults(read, card, k.facts, k.ids);
  const judged = new Set(judgedFaults(read, k.ids));
  Object.assign(entry, { said: k.said, faults,
    held: faults.filter((f) => !judged.has(f)) });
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

/** One card to its row; a crash holds it and keeps what it cost. */
export async function previewCard(card, i, d) {
  const dir = path.join(i.out, card.id);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const refs = cardRefs(card, i.order, i.opts);
  const k = { dir, out: i.out, job: i.opts['job-number'] ?? 'preview',
    home: i.home, order: i.jobNumber ?? i.opts['job-number'] ?? 'preview',
    facts: i.facts, rounds: 0, cost: 0,
    start: Date.now(), ids: refs.screens.map((s) => s.id) };
  k.screenFiles = refs.screens.map((s) => s.file);
  // the writer sees the whole real screens, to choose their crops
  const why = [...refs.reasons, ...(card.planWhy ? [card.planWhy] : [])];
  if (why.length) return fileRow(card, k, why, true);
  try {
    k.refs = await refBytes(refs, d);
    return await decided(card, k, d);
  } catch (e) {
    if (e.stop) return fileRow(card, k, e.stop, true);
    // a call that was never sent leaves nothing spent, and is tried again
    const free = !k.sending || /usage refused/.test(String(e.message))
      || openCall(e);
    // a talk the failure left open says so beside it
    return fileRow(card, k, [...openTalk(card, k), `the call failed: ${
      String(e.message)}`], free);
  }
}

/** The card's row from its pictures, their talk and any ruling. */
async function decided(card, k, d) {
  const paid = paidOf(k.out, card);
  // a picture bought before a stop is read, not bought again
  for (const p of paid.pictures.filter((x) => x.file)) {
    await readEntry(card, k, d, paid, p);
  }
  const first = paid.pictures.find((p) => p.file)
    ?? await attempt(card, k, d, paid, []);
  if (!first) throw stop(['both paid pictures are spent and none was kept']);
  if (first.faults.length) {
    const talk = await talkCard(card, k, paid, d, (more = []) =>
      attempt(card, k, d, paid, [...first.faults, ...more]));
    k.ruled = talk.state === 'confirmed';
  }
  const shown = best(paid);
  const png = path.join(k.dir, 'preview.png');
  fs.copyFileSync(path.join(k.out, shown.file), png);
  recordMade(png, shown);
  // a ruling that stands lifts judgement, never what code holds, and only
  // once both sides have confirmed it
  const open = openTalk(card, k);
  return fileRow(card, k, paid.verdict?.stands && !open.length
    ? heldOf(shown) : [...open, ...shown.faults,
      ...(paid.verdict ? [`ruled: ${paid.verdict.words}`] : [])]);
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
