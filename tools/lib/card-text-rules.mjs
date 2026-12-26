// What every concept card of every client order says beside its seven
// fields, and the words it may not use (LEDGER 4qg, 4rf, 4zg, 4yb, 5af,
// 5ag, 5bb). Code only; read by gate-rules-card.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mustRead } from './named-intake.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
/** The pool's study notes of the reference sites (5ag). */
export const STUDIES = 'skills/taste/library/websites';
export const CARRIES = ['live 3D', 'film', '3D made in advance'];
export const EXTRA = ['reaches', 'studyLines', 'phone', 'carries'];
export const ARABIC_FIELDS = ['headlineAr', 'leadAr'];
/** Two headlines sharing this much of their words are one headline. */
export const HEADLINE_SAME = 0.7;

const said = (v) => typeof v === 'string' && v.trim() !== '';
const flat = (s) => String(s).toLowerCase().replace(/\s+/g, ' ').trim();

let pool;
function studyText() {
  if (pool === undefined) {
    const dir = path.join(ROOT, STUDIES);
    pool = flat(fs.readdirSync(dir).filter((f) => f.endsWith('.md'))
      .map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n'));
  }
  return pool;
}

/** Whether the client's site has Arabic, as the signed intake says. */
export function hasArabic(order) {
  try {
    const i = JSON.parse(fs.readFileSync(path.resolve(ROOT,
      order.intake.file), 'utf8'));
    return /arabic/i.test(JSON.stringify([i.floor, i.deliverables,
      i.brief]));
  } catch (e) {
    mustRead(order, e);
    return false;
  }
}

/** How a card reaches its sector's references, from lines in the pool. */
export function reachFaults(card, id) {
  const out = said(card.reaches) ? [] : [`card ${id}: reaches is empty; `
    + 'say how it reaches the reference sites of its sector (5af)'];
  const lines = String(card.studyLines ?? '').split(/\s*(?:\|\||\n)\s*/)
    .filter(Boolean);
  if (!lines.length) out.push(`card ${id}: studyLines is empty; quote the `
    + 'study lines it used (5ag)');
  for (const l of lines) {
    if (l.length < 20 || !studyText().includes(flat(l))) {
      out.push(`card ${id}: the study line "${l.slice(0, 80)}" is not in `
        + 'the pool (5ag)');
    }
  }
  return out;
}

/** What the phone does and which of the three the page carries (5bb). */
export function buildFaults(card, id) {
  return [...(said(card.phone) ? [] : [`card ${id}: phone is empty; say `
    + 'what the phone does (5bb)']),
  ...(CARRIES.includes(card.carries) ? [] : [`card ${id}: carries is `
    + `"${card.carries ?? ''}"; write one of ${CARRIES.join(', ')} (5bb)`])];
}

/** The Arabic headline and lead beside the picture, as text (4qg). */
export function arabicFaults(card, id, order) {
  if (!hasArabic(order)) return [];
  return ARABIC_FIELDS.filter((f) => !/\p{Script=Arabic}/u.test(
    card[f] ?? '')).map((f) => `card ${id}: ${f} holds no Arabic; this `
    + 'client\'s site has Arabic (4qg)');
}

/** "Modules" for a system sold whole (4zg, 4yb). */
export const moduleFaults = (text, id) => (/\bmodules?\b/i.test(text)
  ? [`card ${id}: says "module"; a complete system is never worded as `
    + 'modules (4zg, 4yb)'] : []);

const wordsOf = (h) => new Set(String(h ?? '').toLowerCase()
  .match(/[\p{L}\p{N}]+/gu) ?? []);

/** Why two headlines are the same or nearly (4rf); '' when they differ. */
export function headlineTwin(a, b) {
  const x = wordsOf(a);
  const y = wordsOf(b);
  if (!x.size || !y.size) return '';
  const both = [...x].filter((w) => y.has(w)).length;
  const share = both / (x.size + y.size - both);
  return share >= HEADLINE_SAME ? `the headline "${b}" says what "${a}" `
    + 'says (4rf)' : '';
}
