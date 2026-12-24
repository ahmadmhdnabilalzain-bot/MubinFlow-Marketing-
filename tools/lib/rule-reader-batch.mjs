// The shared rule reader over several pieces at once (LEDGER 5br): one
// read for all of them. The rule sections are the system text, so they
// are cached and sent once a batch, and the pieces are the message. The
// sections, the batches and each piece's answer are the single reader's
// own (rule-reader.mjs, rule-sections.mjs).
import { isOpus, LoopRefusal } from './gen-loop-config.mjs';
import { jsonOf } from './gen-loop-record.mjs';
import { readAnswer } from './gen-loop-answer.mjs';
import { parseRead } from './rule-reader.mjs';
import { assertWhole, batchesOf, sectionsOf } from './rule-sections.mjs';

export const BATCH_SYSTEM = 'Rule read. You did not write these pieces. '
  + 'Read the numbered rule sections below line by line and judge every '
  + 'piece by meaning, in context; a word alone is never a fault. Answer '
  + 'one JSON object: {"pieces":{"<id>":{"findings":[{"file","line",'
  + '"words","why","fix"}],"notes":[{"index","breaks":true|false,"why"}],'
  + '"setAside":null or {"reason"}}}}, every piece named once. file and '
  + 'line name the rule, words are copied from that piece. setAside only '
  + 'when the piece cannot be corrected.';

const noted = (notes) => (notes?.length ? '\n--- notes from code (not '
  + `faults; answer each) ---\n${notes.map((n, i) => `${i}. "${n.word}"${
    n.why ? `: ${n.why}` : ''}`).join('\n')}` : '');

export const piecesTask = (pieces) => pieces.map((p) => `=== piece ${p.id} `
  + `===\n${p.draft}${noted(p.notes)}${p.earlier?.length
    ? `\n--- your earlier findings ---\n${JSON.stringify(p.earlier)}`
    : ''}`).join('\n\n');

function parseBatch(answer, pieces, files) {
  const all = jsonOf(answer, 'the rule read').pieces ?? {};
  return Object.fromEntries(pieces.map((p) => {
    if (!all[p.id]) throw new LoopRefusal(`piece ${p.id} is not answered`);
    return [p.id, parseRead(JSON.stringify(all[p.id]), { files,
      draft: p.draft, notes: p.notes ?? [] })];
  }));
}

async function readBatch(o, batch, files) {
  return readAnswer(async (task) => {
    const a = await o.ask({ system: `${BATCH_SYSTEM}\n\n${batch.text}`,
      task, files: [] });
    if (!isOpus(a.model)) throw new LoopRefusal('the rule reader was '
      + `served by ${a.model}`);
    return a.text;
  }, piecesTask(o.pieces), (x) => parseBatch(x, o.pieces, files));
}

/** The batches of the services' sections, each whole. */
export function ruleBatches(services, o = {}) {
  const sections = sectionsOf(services, o);
  const batches = batchesOf(sections);
  assertWhole(sections, batches);
  return { sections, batches };
}

/** One piece's answers of every batch read, joined. */
function joined(p, got) {
  const notes = p.notes ?? [];
  return { findings: got.flatMap(({ at, r }) => r[p.id].findings
    .map((f) => ({ ...f, batch: at }))),
  answers: notes.map((n, i) => got.map((g) => g.r[p.id].notes[i])
    .find((x) => x.breaks) ?? got[0].r[p.id].notes[i]),
  setAside: got.map((g) => g.r[p.id].setAside).find(Boolean) ?? null };
}

/** Reads every piece once, against all batches or those of `only`:
 * { pieces: { id: { findings, answers, setAside } }, batches }. */
export async function readPieces(o) {
  const { sections, batches } = ruleBatches(o.services, o);
  const files = new Map(sections.flatMap((s) => s.files)
    .map((x) => [x.path, x.lines]));
  const got = [];
  for (const [at, b] of batches.entries()) {
    if (o.only && !o.only.has(at)) continue;
    got.push({ at, r: await readBatch(o, b, files) });
  }
  return { pieces: Object.fromEntries(o.pieces.map((p) => [p.id,
    joined(p, got)])), batches: got.length };
}
