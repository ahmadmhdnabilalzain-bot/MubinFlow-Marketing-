// The blind bench (LEDGER 4lk): our five concepts and the owner's five,
// shuffled with their labels removed, each scored by a judge on idea
// strength, suite fit, distinctness and premium feel. Our set reaches
// "awaiting owner go" only when it is not beaten overall. Pure parts:
// the judge's call is in tools/concept-bench.mjs.
import { aloneOf, unlabelled } from './strict-answer.mjs';
import { readFileSync } from 'node:fs';

const list = (v) => (Array.isArray(v) ? v : []);

import { seatRecordHolds } from './past-seats.mjs';

export const CRITERIA = ['idea', 'suite', 'distinct', 'premium'];
// The judge's model: org/runtime.json is the one place it is set
// (LEDGER 4mk), the creative director's seat.
export const MODEL = JSON.parse(readFileSync(
  new URL('../../org/runtime.json', import.meta.url), 'utf8'))
  .models['creative-director'];
const LABELS = 'ABCDEFGHIJKLMNOP'.split('');

/** A repeatable shuffle (mulberry32) so a run can be replayed. */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The ten, shuffled, under letters; `mapping` says whose each is and is
 * kept out of the judge's text. Each item is {title, text}. */
export function blindSet(ours, theirs, seed = 1) {
  const all = [...ours.map((x) => ({ ...x, from: 'ours' })),
    ...theirs.map((x) => ({ ...x, from: 'theirs' }))];
  const rand = rng(seed);
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  const mapping = {};
  const items = all.map((x, i) => {
    mapping[LABELS[i]] = x.from;
    return { label: LABELS[i], title: x.title, text: x.text };
  });
  return { items, mapping };
}

/** The judge's task: the ten under letters, and the form of the answer. */
export function benchTask(items, context = '') {
  const body = items.map((x) => `${x.label}. ${x.title}\n${x.text}`)
    .join('\n\n');
  const tail = context ? `\n${context}\n` : '';
  return `Ten landing-page concepts for a suite of software products, `
    + `unlabelled. Score each from 0 to 10 on: ${CRITERIA.join(', ')} `
    + `(idea strength, suite fit, distinctness from the other nine, `
    + `premium feel). Reply with one JSON object only: `
    + `{"A": {"idea": n, "suite": n, "distinct": n, "premium": n}, ...} `
    + `for every letter.\n\n${body}\n${tail}`;
}

/** The judge's scores from its answer; throws if one is missing. */
export function parseScores(answer, labels) {
  const scores = aloneOf(unlabelled(String(answer)));
  if (!scores) throw new Error('the judge gave no scores');
  for (const l of labels) {
    for (const k of CRITERIA) {
      const v = scores[l]?.[k];
      if (!Number.isFinite(v) || v < 0 || v > 10) {
        throw new Error(`the score ${l}.${k} is missing or not 0 to 10`);
      }
    }
  }
  return scores;
}

/** Each side's total, and per criterion, from the scores and the map. */
export function totals(scores, mapping) {
  const t = { ours: 0, theirs: 0, byCriterion: {} };
  for (const k of CRITERIA) t.byCriterion[k] = { ours: 0, theirs: 0 };
  for (const [label, from] of Object.entries(mapping)) {
    for (const k of CRITERIA) {
      const v = scores[label]?.[k] ?? 0;
      t[from] += v;
      t.byCriterion[k][from] += v;
    }
  }
  return t;
}

/** Ours is beaten when the owner's five total more overall. */
export const beaten = (t) => t.theirs > t.ours;

/** The bench file: the verdict, the scores and the map, for the gate. */
export function benchRecord({ mapping, scores, costUsd, model = MODEL }) {
  const t = totals(scores, mapping);
  return { model, costUsd, mapping, scores, totals: t, beaten: beaten(t) };
}

/** Why a bench file does not clear the set; [] when ours is not beaten.
 * The totals are recomputed from the scores, never trusted. */
export function benchProblems(file, read) {
  const at = 'website-concept: the blind bench';
  if (!file) return [`${at} is not recorded; the five are judged beside `
    + 'the owner\'s five before the owner sees them'];
  const text = read(file);
  if (text === null) return [`${at}: ${file} does not exist`];
  let b;
  try { b = JSON.parse(text); } catch { return [`${at}: ${file} is not JSON`]; }
  const out = [];
  if (!seatRecordHolds(b.model, 'creative-director', MODEL)) {
    out.push(`${at} was not judged by ${MODEL}`);
  }
  if (!(b.costUsd >= 0)) out.push(`${at} has no recorded cost`);
  const from = Object.values(b.mapping ?? {});
  if (from.filter((f) => f === 'ours').length !== 5
    || from.filter((f) => f === 'theirs').length !== 5) {
    return [...out, `${at} is not five of ours against five of theirs`];
  }
  try {
    parseScores(JSON.stringify(b.scores), Object.keys(b.mapping));
  } catch (e) {
    return [...out, `${at}: ${e.message}`];
  }
  if (beaten(totals(b.scores, b.mapping))) {
    out.push(`${at} beat our five; they do not reach the owner`);
  }
  return out;
}
