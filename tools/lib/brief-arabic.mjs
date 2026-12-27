// The Arabic version of the brief waiting for the owner's word (LEDGER
// 4te, 4sm). A named step of the brief flow: the Arabic editor's seat
// translates the brief's lines; the result is filed on the order as
// `briefArabic`, queued for the Arabic gate and marked "awaiting
// Arabic check". The brief's writer confirms the draft before it is
// filed (brief-arabic-talk). The gate itself is held under 4sm: this
// step drafts, it never judges. The card shows this text only after the
// gate has
// passed it (gate: 'passed'); with none (or
// one made for an older English brief) it says the translation is
// being made, never the English as if it were final.
import { withActions } from './actions.mjs';
import { atHome } from './talk-home.mjs';
import crypto from 'node:crypto';
import { flatten } from './owner-sign.mjs';
import { arabicNameFaults, listOf } from './product-names.mjs';
import { isRefused } from './brief-arabic-print.mjs';
import { briefTalkProblems, confirmBrief, takeOver }
  from './brief-arabic-talk.mjs';
import { changeRows } from './held-rows.mjs';

export const BRIEF_ARABIC_SEAT = 'arabic-editor';
export const BRIEF_ARABIC_STATUS = 'awaiting-arabic-check';
const LATIN_KEPT = /MubinFlow - [A-Z][a-z]+(?: [A-Z][a-z]+)*/g;
const ARABIC = /[\u0600-\u06FF]/;

/** A fingerprint of the English lines, so a changed brief is seen. */
export const shaOfLines = (lines) => crypto.createHash('sha256')
  .update(lines.join('\n')).digest('hex').slice(0, 16);

/** The lines of a brief document's body, as the card shows them. */
export const linesOfBody = (body) => flatten(body)
  .join('\n').split('\n');

/** Faults of an Arabic draft against its English lines: empty. */
export function arabicDraftProblems(en, ar, names) {
  const out = [];
  if (!Array.isArray(ar) || ar.length !== en.length) {
    return [`the translation has ${Array.isArray(ar) ? ar.length : 'no'} `
      + `lines for ${en.length}`];
  }
  en.forEach((line, i) => {
    if (/[A-Za-z]{4}/.test(line.replace(LATIN_KEPT, '')) && !ARABIC
      .test(ar[i] ?? '')) out.push(`line ${i + 1} is not Arabic`);
    for (const m of line.match(LATIN_KEPT) ?? []) {
      if (!String(ar[i]).includes(m)) {
        out.push(`line ${i + 1} changes the name ${m}`);
      }
    }
  });
  for (const f of names ? arabicNameFaults(ar.join('\n'), names) : []) {
    out.push(`a product name is written in Arabic (${f.hit})`);
  }
  const AI = /(^|[^A-Za-z])AI([^A-Za-z]|$)|الذكاء الاصطناعي/;
  if (AI.test(ar.join('\n')) && !AI.test(en.join('\n'))) {
    out.push('the word AI appears only in the Arabic');
  }
  return out;
}

const SYSTEM = 'Translate each English line of a business brief into '
  + 'formal Modern Standard Arabic for a UAE business owner. Keep every '
  + 'number, date and colour code as written. Keep every name of the '
  + 'form "MubinFlow - <Product>" exactly as written, in Latin letters. '
  + 'Keep a leading indent and any "Label:" in step with the line. Never '
  + 'write the words "AI" or "artificial intelligence" unless the English '
  + 'line does. Answer with a JSON array of strings, one per input line, '
  + 'same order, nothing else.';

/** Translates the brief's `lines` through `deps.ask` (the Arabic
 * editor's seat), in chunks that keep the order. */
export async function translateLines(lines, deps, note = '',
  place = lines.map((_, i) => i)) {
  const out = [];
  for (let i = 0; i < lines.length; i += 60) {
    const chunk = lines.slice(i, i + 60);
    // a call that writes names its work, so what was paid is kept
    const r = await withActions({ pieceId: `brief-lines-${place[i]}` },
      () => deps.ask({ work: 'client-brief', seat: BRIEF_ARABIC_SEAT,
        system: note ? `${SYSTEM} ${note}` : SYSTEM,
        task: JSON.stringify(chunk) }));
    const m = /\[[\s\S]*\]/.exec(r.text ?? '');
    let got = [];
    try { got = m ? JSON.parse(m[0]) : []; } catch { got = []; }
    if (got.length !== chunk.length) return { problems: [`a chunk of `
      + `${chunk.length} lines came back as ${got.length}`] };
    out.push(...got.map(String));
  }
  return { ar: out };
}

/** Files the Arabic draft of the brief `wait` on the order: queued for
 * the Arabic gate, marked awaiting the Arabic check. `lines` are the
 * English lines (from linesOfBody). `deps.keep(order)` saves the order
 * while the writer and the Arabic seat still talk. */
export async function briefArabic(order, lines, version, deps) {
  const sha = shaOfLines(lines);
  // what is filed and confirmed for these lines is given back, not made
  if (currentArabic(order, lines)) {
    return { order, briefArabic: order.briefArabic, already: true };
  }
  const draft = order.briefArabicDraft?.sha === sha
    ? order.briefArabicDraft : { ar: [], open: [] };
  const check = (ar) => arabicDraftProblems(lines, ar,
    deps.names ? listOf(deps.names) : undefined);
  const had = order.briefArabicTalk?.sha === sha ? order.briefArabicTalk : {};
  const kept = { ...structuredClone(had),
    refused: structuredClone(order.briefArabicRefused ?? []),
    talks: structuredClone(order.talks ?? []), open: [...draft.open] };
  const rows = { file: deps.file, order: order.jobNumber };
  const gone = takeOver(kept.talks, sha);
  if (deps.file) {
    for (const id of gone) changeRows(deps.file, rows.order, id, () => null);
  }
  const ar = [...draft.ar];
  const marks = () => ({ briefArabicRefused: kept.refused,
    briefArabicTalk: { sha, made: kept.made, yes: kept.yes,
      fault: kept.fault, no: kept.no } });
  const held = () => ({ ...order, talks: kept.talks, ...marks(),
    briefArabicDraft: { sha, ar, open: kept.open } });
  atHome(kept.talks, { on: order });
  if (gone.length) deps.keep?.(held());
  await confirmBrief({ id: sha, lines, ar, kept, ask: deps.ask,
    seat: BRIEF_ARABIC_SEAT, check, rows,
    translate: (some, note, at) => translateLines(some, deps, note, at),
    save: () => deps.keep?.(held()) });
  const mended = check(ar);
  if (mended.length > 0) return { problems: mended };
  if (isRefused(kept.refused, ar)) {
    return { problems: ['this Arabic was refused before'] };
  }
  const at = deps.now ?? new Date().toISOString();
  const rec = { status: BRIEF_ARABIC_STATUS, seat: BRIEF_ARABIC_SEAT, at,
    version, sha, ar: ar.join('\n'), gate: 'queued-held-4sm' };
  // one entry for each English version
  const was = order.arabicQueue ?? [];
  const queue = was.some((q) => q.kind === 'brief-arabic' && q.sha === sha)
    ? was : [...was, { id: `a${was.length + 1}`, kind: 'brief-arabic', sha,
      version, at, status: 'queued' }];
  const { briefArabicDraft, ...rest } = order;
  return { order: { ...rest, talks: kept.talks, briefArabic: rec,
    ...marks(), arabicQueue: queue }, briefArabic: rec };
}

/** The Arabic text that belongs to these English lines and whose talk
 * is confirmed, or null. */
export const currentArabic = (order, lines) =>
  (order.briefArabic?.sha === shaOfLines(lines)
    && briefTalkProblems(order).length === 0 ? order.briefArabic : null);
