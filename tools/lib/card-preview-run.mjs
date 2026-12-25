// The run of the card previews: every card at once; for each, one
// picture and the fact reader; a refusal is a talk
// (card-preview-talk.mjs) of remakes, ruled after three rounds. Every
// part that reaches a model or the network is passed in (`d`):
// { image, ask, model, rasterise? }.
import { recordMade } from './picture-record.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { cardRefs } from './card-preview.mjs';
import { briefOf, cropOf, recordFaults, recordPath, writePrompt,
} from './card-prompt-write.mjs';
import { parseRead, readFaults, readerTask, smallOf, SYSTEM }
  from './card-preview-read.mjs';
import { wordmarkPng } from './preview-image.mjs';
import { openCall } from './paid-job.mjs';
import { talkCard } from './card-preview-talk.mjs';
import { talksAt, wasRuled } from './talk-seats.mjs';
import { talkProblems } from './talks.mjs';

/** The first picture and one remake for each of the three rounds. */
export const TRIES = 4;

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
    const r = await d.ask({ channel: 'picture-judge',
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

/** One picture and its reading; costs are added to `k`. Without a sound
 * record of its prompt no picture is bought. */
async function attempt(card, k, d, fix) {
  const w = await written(card, k, d, fix);
  const faults = w.faults ?? recordFaults(w.record, w.prompt);
  if (faults.length) return { unwritten: faults };
  fs.writeFileSync(recordPath(k.dir), `${JSON.stringify(w.record,
    null, 2)}\n`);
  fs.appendFileSync(path.join(k.dir, 'prompt.txt'),
    `=== round ${k.rounds + 1} ===\n${w.prompt}\n`);
  k.sent = w.refs;
  k.prompt = w.prompt;
  k.sending = true;
  const img = await d.image({ prompt: w.prompt, refs: w.refs,
    planId: w.record.writerCallId ?? card.planId });
  k.sending = false;
  k.rounds += 1;
  k.cost += img.costUsd ?? 0;
  const png = path.join(k.dir, 'preview.png');
  fs.writeFileSync(png, img.png);
  recordMade(png, { model: img.plan?.endpoint ?? 'picture seat',
    costUsd: img.costUsd });
  const read = await readPicture(card, k, d, smallOf(img.png));
  k.lines = read?.lines ?? [];
  return read ? readFaults(read, card, k.facts, k.ids) : null;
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
    facts: i.facts, rounds: 0, cost: 0,
    start: Date.now(), ids: refs.screens.map((s) => s.id) };
  k.screenFiles = refs.screens.map((s) => s.file);
  // the writer sees the whole real screens, to choose their crops
  const why = [...refs.reasons, ...(card.planWhy ? [card.planWhy] : [])];
  if (why.length) return fileRow(card, k, why, true);
  try {
    k.refs = await refBytes(refs, d);
    await picture(card, k, d, []);
    if (k.faults.length) {
      const talk = await talkCard(card, k, d,
        (fix) => picture(card, k, d, fix));
      k.ruled = wasRuled(talk);
    }
    return fileRow(card, k, k.faults);
  } catch (e) {
    if (e.stop) return fileRow(card, k, e.stop, true);
    // an image call that may have been sent counts as a try; a call the
    // gateway refused was not sent, and a picture bought is journalled
    const free = !k.sending || /usage refused/.test(String(e.message))
      || openCall(e);
    // a talk the failure left open says so beside it
    return fileRow(card, k, [...openTalk(card, k), `the call failed: ${
      String(e.message)}`], free);
  }
}

const openTalk = (card, k) => {
  const { talks } = talksAt(path.join(k.out, `talks-${card.id}.json`));
  return talks.length ? talkProblems(talks) : [];
};

/** The next picture, its faults in `k.faults`. A prompt not written or a
 * picture not read stops the card with no try spent: the picture stands,
 * to be read again. */
async function picture(card, k, d, fix) {
  const got = await attempt(card, k, d, fix);
  const stop = got?.unwritten
    ?? (got === null ? ['the reader gave no readable answer'] : null);
  if (stop) throw Object.assign(new Error(stop.join('; ')), { stop });
  k.faults = got;
}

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
