// The Arabic of a social piece through the Arabic gate (LEDGER 4me, 4mn,
// 4pu): every Arabic line of the piece in one batched call, the gate's
// corrections written back into the piece, a held text refused with its
// reason. The pass is filed beside the piece, so unchanged text is not
// gated twice. Never Gemini: the seats are Claude.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ARABIC = /[\u0621-\u064A]/u;
const SKIP = new Set(['retrieved']);

const get = (o, keys) => keys.reduce((x, k) => x?.[k], o);

/** Every Arabic string of `w` as a gate line: its path as the id, and
 * the string at the same path under `en`, when there is one. */
export function arabicLines(w) {
  const out = [];
  const walk = (v, keys) => {
    if (typeof v === 'string') {
      if (!ARABIC.test(v)) return;
      const en = get(w, keys.map((k) => (k === 'ar' ? 'en' : k)));
      out.push({ id: keys.join('.'), ar: v,
        ...(keys.includes('ar') && typeof en === 'string' ? { en } : {}) });
    } else if (v && typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) {
        if (!SKIP.has(k)) walk(x, [...keys, k]);
      }
    }
  };
  walk(w, []);
  return out;
}

function put(w, id, text) {
  const keys = id.split('.');
  const last = keys.pop();
  get(w, keys)[last] = text;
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
  const file = path.join(ctx.dir, `${ctx.id}.arabic.json`);
  if (lines.length === 0 || readHash(file) === hashOf(lines)) return;
  const r = await gate(lines, ctx);
  if (!r.approved) {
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
