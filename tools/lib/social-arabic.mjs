// The Arabic of a social piece through the Arabic gate (LEDGER 4me, 4mn,
// 4pu): every Arabic line of the piece in one batched call, the gate's
// corrections written back into the piece, a held text refused with its
// reason. The pass is filed beside the piece, so unchanged text is not
// gated twice. Never Gemini: the seats are Claude.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { refuseDialect } from './social-dialect.mjs';
import { writeAtomic } from './atomic-write.mjs';

const ARABIC = /[\u0621-\u064A]/u;
const SKIP = new Set(['retrieved']);

/** A text as its paragraphs and the breaks between them: a seat answers
 * in one line, so a caption goes to it a paragraph at a time (the first
 * real post, 22 December, came back cut to its first one). */
const partsOf = (t) => String(t).split(/(\s*\n\s*)/);
const paragraphs = (t) => partsOf(t).filter((_x, i) => i % 2 === 0);

const get = (o, keys) => keys.reduce((x, k) => x?.[k], o);

/** Every Arabic string of `w` as a gate line: its path as the id, and
 * the string at the same path under `en`, when there is one. */
export function arabicLines(w) {
  const out = [];
  const walk = (v, keys) => {
    if (typeof v === 'string') {
      if (!ARABIC.test(v)) return;
      const en = get(w, keys.map((k) => (k === 'ar' ? 'en' : k)));
      const paired = keys.includes('ar') && typeof en === 'string';
      const [ar, es] = [paragraphs(v), paired ? paragraphs(en) : []];
      const id = keys.join('.');
      if (ar.length === 1) {
        out.push({ id, ar: v, ...(paired ? { en } : {}) });
      } else ar.forEach((p, i) => ARABIC.test(p) && out.push({
        id: `${id}#${i + 1}`, ar: p,
        ...(es.length === ar.length ? { en: es[i] } : {}) }));
    } else if (v && typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) {
        // `design.notes` is what the client asked of the designer,
        // in their own words: never shown, never gated or rewritten
        const asked = k === 'notes' && keys.at(-1) === 'design';
        if (!SKIP.has(k) && !asked) walk(x, [...keys, k]);
      }
    }
  };
  walk(w, []);
  return out;
}

function put(w, id, text) {
  const [at, n] = id.split('#');
  const keys = at.split('.');
  const last = keys.pop();
  const own = get(w, keys);
  if (!n) { own[last] = text; return; }
  const parts = partsOf(own[last]);
  parts[(Number(n) - 1) * 2] = text;
  own[last] = parts.join('');
}

const hashOf = (lines) => createHash('sha256')
  .update(JSON.stringify(lines.map((l) => [l.id, l.ar]))).digest('hex');

const readHash = (file) => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')).hash; } catch {
    return null;
  }
};

/** `gate(lines, ctx)` -> { approved, lines, record?, heldBecause? }.
 * Returns `pass(w, { dir, id, ... })`, which corrects `w` in place. */
export const arabicPass = (gate) => async (w, ctx) => {
  const lines = arabicLines(w);
  // never gated as formal Arabic when a dialect was asked (5bf)
  if (lines.length) refuseDialect(ctx.dialect, ['ar']);
  const file = path.join(ctx.dir, `${ctx.id}.arabic.json`);
  if (lines.length === 0 || readHash(file) === hashOf(lines)) return;
  const r = await gate(lines, ctx);
  if (!r.approved) {
    // the words and the faults that stood, to troubleshoot the hold
    fs.mkdirSync(ctx.dir, { recursive: true });
    writeAtomic(path.join(ctx.dir, `${ctx.id}.arabic-held.json`),
      JSON.stringify({ lines, record: r.record ?? null }, null, 1));
    throw new Error(`${ctx.id}: the Arabic is held: `
      + `${r.heldBecause ?? 'no reason given'}`);
  }
  for (const l of r.lines) put(w, l.id, l.ar);
  fs.mkdirSync(ctx.dir, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(
    { hash: hashOf(arabicLines(w)), record: r.record ?? null }, null, 1));
};

/** Tests and rehearsals only: passes every line and says it stood in. */
export const standInArabic = async (lines) => ({ approved: true, lines,
  record: { standIn: true } });
