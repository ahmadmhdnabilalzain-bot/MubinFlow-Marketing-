// The pictures of the shown cards (LEDGER 4yg, 4yh): one first screen
// each, the fact reader, and a failed picture tried again alone, at most
// PICTURE_TRIES times in all; then the step is held with the reasons.
// Passed pictures are never made again, and every answer is journalled.
import { draftSay } from './draft-say.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { journaled } from './call-journal.mjs';
import { cardFacts } from './card-preview.mjs';
import { previewCard } from './card-preview-run.mjs';
import { talksAt } from './talk-seats.mjs';
import { given } from './paid-pictures.mjs';
import { shownCards } from './card-preview-command.mjs';
import { jobLines } from './card-preview-plan.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { parseRead } from './card-preview-read.mjs';
import { inSlot } from './paid-job.mjs';
import { onRecord } from './prompt-write.mjs';
import { withUsage } from './usage.mjs';
import { docsDir, fileDoc, fileStep, readOrder } from './card-record.mjs';

/** A picture is tried this many times in all (each try one remake). */
export const PICTURE_TRIES = 3;
const WRITER = 'generation-specialist';

const json = (f, none) => (fs.existsSync(f)
  ? JSON.parse(fs.readFileSync(f, 'utf8')) : none);

/** The try file: each card's failed tries, kept across a restart. */
const triesOf = (out) => json(path.join(out, 'tries.json'), {});

/** An answer that cannot be read is not filed in the journal, so the
 * next run asks the reader again about the same journalled picture. */
const readable = (ask) => async (q) => {
  const r = await ask(q);
  return q.prompting || parseRead(r.text) ? r : { ...r, ok: false };
};

/** One card until it passes or its tries are spent. */
async function oneCard(card, i, c) {
  // check.json also keeps the lines read; the record's row does not
  const row = () => {
    let kept;
    try {
      kept = json(path.join(i.out, card.id, 'check.json'), {});
    } catch (e) {
      // a half-written row is no row: the card is run again, and what was
      // paid for is read from its ledger, never bought again
      if (!(e instanceof SyntaxError)) throw e;
      return null;
    }
    const { linesRead, ...r } = kept;
    return r.card ? r : null;
  };
  if (row()?.outcome === 'passed') return row();
  let last = row();
  // each release of the card, by either of its rows, opens one more try
  const tries = () => PICTURE_TRIES + given(i.out, card.id,
    [path.join(i.out, `talks-${card.id}.json`)]);
  // with no row to show, the card is run once though its tries are spent:
  // what was paid for is in its ledger, nothing more is bought, and that
  // run is no try
  while (!last || (triesOf(i.out)[card.id] ?? 0) < tries()) {
    const n = triesOf(i.out)[card.id] ?? 0;
    const spent = n >= tries();
    const dir = path.join(c.journal, `${card.id}-${n}`);
    const image = (q) => inSlot(c.file, `card:${card.id}`,
      () => c.d.image(q));
    last = await previewCard(card, i, { ...c.d,
      image: journaled(dir, 'image', image),
      ask: journaled(dir, 'read', readable(c.d.ask)) });
    if (last.outcome === 'passed') return last;
    // the next run of the step tries it again, with the same journal;
    // a ruled card is decided and bought no more
    if (last.unjudged || last.ruled || spent) return last;
    writeAtomic(path.join(i.out, 'tries.json'), JSON.stringify({
      ...triesOf(i.out), [card.id]: n + 1 }));
  }
  return last;
}

/** The run's inputs: the order, where the pictures go and the facts. */
function inputs(order, file, deps, job) {
  const out = path.join(docsDir(file), 'card-preview');
  fs.mkdirSync(out, { recursive: true });
  return { order, out, facts: cardFacts(order), jobsRoot: deps.jobsRoot,
    orderFile: path.resolve(file),
    opts: { 'job-number': job, 'brand-dir': deps.brandDir,
      'screens-dir': deps.screensDir } };
}

const summaryOf = (rows) => ({ passed: rows.filter((r) => r.outcome
  === 'passed').length, total: rows.length, costUsd: Number(rows.reduce(
  (a, r) => a + r.costUsd, 0).toFixed(4)), cards: rows,
at: new Date().toISOString() });

/** The picture step of one order. */
export async function cardPicturesStep({ file, deps, jobNumber }) {
  // no picture is bought on a set its maker has not had a word on
  const why = await draftSay({ file, artifact: 'card-preview', jobNumber,
    jobsRoot: deps.jobsRoot, seat: deps.seat, ask: deps.seatAsk });
  if (why) return { ok: false, code: 'failed', message: why };
  const order = readOrder(file);
  const lines = deps.live ? jobLines(deps.jobsRoot, jobNumber) : undefined;
  const cards = shownCards(path.join(docsDir(file), 'concept-cards.json'),
    lines);
  // the held row of an unread picture names this job and lies with it
  const i = { ...inputs(order, file, deps, jobNumber), jobNumber,
    home: path.dirname(path.resolve(file)) };
  const c = { file, journal: path.join(docsDir(file), 'journal'), d: {
    image: onRecord(i.out, deps.image),
    ask: deps.ask, model: deps.readerModel } };
  const ctx = { job: jobNumber, step: 'card-preview', service: 'website',
    role: WRITER, root: deps.jobsRoot, spend: order.spend };
  const rows = await withUsage(ctx, () => Promise.all(cards.map((card) =>
    oneCard(card, i, c))));
  const summary = summaryOf(rows);
  const doc = fileDoc(file, 'card-preview', summary);
  const held = rows.filter((r) => r.outcome !== 'passed');
  if (held.length > 0) {
    return { ok: false, code: 'failed', message: `card-preview held: ${held
      .map((r) => `${r.card}: ${r.reasons.join('; ')}`).join(' | ')}` };
  }
  const shown = cards.map((x) => x.id);
  const talks = cards.flatMap((x) => talksAt(path.join(i.out,
    `talks-${x.id}.json`)).talks);
  fileStep(file, 'card-preview', { role: WRITER, files: [doc], talks,
    costUsd: summary.costUsd }, { pictures: shown.length,
    shortlist: shown });
  return { ok: true, doc: { artifact: 'card-preview', body: summary } };
}
