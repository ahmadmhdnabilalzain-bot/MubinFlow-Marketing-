// The takes of one card preview: the prompt written, the picture bought
// (or handed in by hand) and read, filed in the piece's paid ledger.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { AGAIN } from './strict-answer.mjs';
import { askRead, Unreadable } from './unread-ask.mjs';
import { withActions } from './actions.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { briefOf, cropOf, recordFaults, recordPath, writePrompt,
} from './card-prompt-write.mjs';
import { judgedFaults, parseRead, readFaults, readerTask, smallOf, SYSTEM }
  from './card-preview-read.mjs';
import { handIn, READER } from './card-preview-talk.mjs';
import { bought, fitting, gated, mayBuy, noGateRow, pendingOf, refile,
  refuseGate, refusedWork, releaserSays, releasedSeat,
  takeBytes }
  from './paid-pictures.mjs';

/** The reading of one picture: an answer that cannot be read is kept in
 * unread.txt and the same picture is asked again, up to the held row that
 * the order's clock wakes (unread-ask.mjs). */
async function readPicture(card, k, d, small) {
  // the real files beside the picture (4yh)
  const files = [small, ...named(k.sent)];
  const ask = async (again) => {
    const task = readerTask(k.facts, k.ids);
    const r = await withActions({ pieceId: card.id }, () => k.reader({
      channel: 'picture-judge', model: d.model, system: SYSTEM,
      task: again ? `${task}\n\n${AGAIN}` : task, files, step: 'review',
      card: card.id }));
    k.cost += r.costUsd ?? 0;
    k.said = r.text;
    const read = parseRead(r.text, k.ids);
    if (read) return read;
    fs.appendFileSync(path.join(k.dir, 'unread.txt'), `${r.text}\n`);
    throw new Unreadable('not the lists asked');
  };
  try {
    // the row lies under the order, wherever the pictures are put
    return (await askRead({ root: k.home ?? k.out, order: k.rowOrder, ask,
      matter: `${k.job}/unread-card-${card.id}`, seat: READER,
      read: (value) => ({ kind: 'passed', value }) })).value;
  } catch (e) {
    if (e.held) throw stop([e.message]);
    throw e;
  }
}

/** The written prompt and the references its crops give. The writer
 * sees the whole real screens, to choose its crops. */
async function written(card, k, d, fix, no) {
  const screens = k.ids.map((id, n) => ({ name: `screen-${id}${
    path.extname(k.screenFiles[n])}`,
    bytes: fs.readFileSync(k.screenFiles[n]) }));
  const files = [...screens, ...no?.files ?? []];
  const faults = no ? [...fix, no.text] : fix;
  const ask = releasedSeat(k.writer, k.paid, [k.talks]);
  const got = await writePrompt(card, briefOf(card, k.facts, k.ids), {
    ask, cost: (c) => { k.cost += c; },
    keep: (e) => fs.appendFileSync(path.join(k.dir, 'drafts.jsonl'),
      `${JSON.stringify(e)}\n`) }, files, faults);
  if (got.faults) return got;
  return { ...got, refs: await cropsOf(k, got.crops) };
}

/** The next picture while one may be bought (null where none may), or
 * the take still out: its prompt written, the picture filed, and read.
 * Without a sound record of its prompt no picture is bought. Under a
 * ruling, or as a release's take, the writer is given the refused work. */
export async function attempt(card, k, d, paid, fix, forced) {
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
  const w = await written(card, k, d,
    [...fix, ...releaserSays(paid, [k.talks])],
    last && refusedWork(paid, last));
  const faults = w.faults ?? recordFaults(w.record, w.prompt);
  if (faults.length) {
    k.writer.drop();
    refuseGate(paid, k.drawn, faults, [k.talks]);
    throw stop(faults);
  }
  writeAtomic(recordPath(k.dir), `${JSON.stringify(w.record,
    null, 2)}\n`);
  fs.appendFileSync(path.join(k.dir, 'prompt.txt'),
    `=== picture ${paid.pictures.length + 1} ===\n${w.prompt}\n`);
  return { prompt: w.prompt, refs: w.refs, keep: { crops: w.crops,
    record: w.record, planId: w.record.writerCallId ?? card.planId } };
}

/** The picture handed in by hand, filed and read on its own bytes; null
 * where there is none, or its bytes were already a picture of this card. */
export async function handedIn(card, k, d, paid) {
  const from = handIn(k.out, card);
  if (!fs.existsSync(from)) return null;
  const png = fs.readFileSync(from);
  if (paid.pictures.some((p) => p.print === printOf(png))) return null;
  const n = paid.pictures.length + 1;
  const entry = { drawn: k.drawn, era: paid.declared.length, handed: true,
    prompt: 'handed in by hand', model: 'handed in by our team',
    file: `${card.id}-picture-${n}.png` };
  writeAtomic(path.join(k.out, entry.file), png);
  paid.pictures.push(entry);
  paid.save();
  return readEntry(card, k, d, paid, entry);
}

export const stop = (why) => Object.assign(new Error(why.join('; ')),
  { stop: why });

const printOf = (bytes) => crypto.createHash('sha256').update(bytes)
  .digest('hex');

/** A filed picture's reading, made once for the bytes shown to the
 * reader; other bytes are read anew. Unread, the card stops with the
 * picture standing, to be read again. */
export async function readEntry(card, k, d, paid, entry) {
  const png = takeBytes(k.out, entry.file);
  const seen = printOf(png);
  // the card shows these bytes, whatever the file holds later
  k.shown.set(entry.file, png);
  if (entry.faults && entry.print === seen) return entry;
  // bytes changed since they were judged: no yes given on them holds
  if (entry.print && entry.print !== seen) {
    delete entry.judged;
    delete entry.unmet;
    k.changed = true;
  }
  k.sent ??= k.refs;
  k.reading = entry.file;
  const read = await readPicture(card, k, d, smallOf(png));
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

/** Where the gate's row of a card lies. */
export const gateAt = (card, k) => ({ root: k.root, dir: k.out,
  job: k.job === 'preview' ? undefined : k.job, piece: card.id });
