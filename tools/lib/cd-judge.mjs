// The creative director's rubric as the judge is asked it (LEDGER 4oh).
// Pure parts: the task, the reading of the answer, the median over runs
// and the verdict built through the contract (which counts the faults
// itself: the judge is told the counts and may not change them). The
// model call is given in by the tool that judges, never made here.
import fs from 'node:fs';
import { judgeText } from './ui-bans.mjs';
import { register } from 'tsx/esm/api';

// The contract is TypeScript: load it whether or not the tool was
// started with --import tsx.
register();
const c = await import('../../packages/contract/src/index.ts');
const { MARKETING_CD_DEFINITIONS: DEFS } = c;
const RAW_BRIEF = ['business', 'facts', 'results'];

/** The aspects asked of a piece: those its kind carries, less proof
 * where the brief holds no real result. */
export const aspectsAsked = (kind, results) => c.marketingCdScored(kind,
  results.length > 0);

/** What the brief holds, from a file: { business, facts, results }. */
export function readBrief(file) {
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  // A stored client brief (its body, or the document) is read by the
  // contract's one function, the same the makers' tasks use (LEDGER 4ol).
  const body = raw.body ?? raw;
  const b = body.snapshot !== undefined && RAW_BRIEF.every((k) =>
    raw[k] === undefined) ? c.marketingBriefFacts(body) : raw;
  for (const k of ['business', 'facts', 'results']) {
    if (b[k] === undefined) throw new Error(`${file}: the brief has no ${k}`);
  }
  if (!Array.isArray(b.facts) || !Array.isArray(b.results)) {
    throw new Error(`${file}: facts and results are lists`);
  }
  return b;
}

/** The piece's words, from a file: { headline, ctas, copy }. */
export function readPiece(file) {
  const p = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (typeof p.headline !== 'string' || !p.headline.trim()) {
    throw new Error(`${file}: the piece has no headline`);
  }
  return { headline: p.headline, ctas: p.ctas ?? [], copy: p.copy ?? [] };
}

/** A capture's manifest as the piece it shows: the hero's heading, the
 * buttons of the page, the words of every section, and the focal
 * points counted from its layout above the fold (the desktop view). */
export function pieceFromCapture(manifest) {
  const v = manifest.views.find((x) => x.size === 'desktop')
    ?? manifest.views[0];
  const top = v.sections.filter((s) => s.box.y < v.viewport.h);
  const head = top.find((s) => s.heading?.trim());
  if (!head) throw new Error('the capture has no heading above the fold');
  const ctas = [...new Set(v.sections.flatMap((s) => s.buttons))]
    .slice(0, 20);
  const copy = v.sections.flatMap((s) => [s.heading, s.text])
    .map((t) => (t ?? '').trim()).filter(Boolean)
    .map((t) => t.slice(0, 1200)).slice(0, 60);
  return { headline: head.heading, ctas, copy,
    focal: c.marketingCdFocal(v) };
}

/** The task: the piece's words, the brief, what code counted, the
 * aspects with their definitions, and the shape of the answer. */
export function cdTask({ kind, lang, piece, brief, aspects }) {
  const counts = c.marketingCdCount(faultsOf(piece, brief, false));
  const asked = aspects.map((a) => `- ${a}: ${DEFS[a]}`);
  const shape = { scores: Object.fromEntries(aspects.map((a) => [a, 'n'])),
    critique: Object.fromEntries(aspects.map((a) => [a, { visual: '...',
      copy: '...', critique: '...' }])),
    template: { yes: false, reason: '...' },
    notes: { concept: '...', copy: '...', art: '...' } };
  return [`You are the creative director. One ${kind} for the business `
    + `"${brief.business}" (language: ${lang === 'ar' ? 'Arabic' : 'English'}`
    + '). Its pictures are attached. Its words, as made:',
  `HEADLINE: ${piece.headline}`,
  `CALLS TO ACTION: ${piece.ctas.join(' | ') || '(none)'}`,
  `COPY: ${piece.copy.join(' | ') || '(none)'}`,
  `THE BRIEF (the only source of facts): ${brief.facts.join(' | ')}`,
  `REAL RESULTS IN THE BRIEF: ${brief.results.join(' | ') || '(none)'}`,
  'Counted by code, not by you; do not recount or dispute: headline '
    + `${counts.headlineWords} words; buzzwords in the headline `
    + `${JSON.stringify(counts.buzzwords)}; passive calls to action `
    + `${JSON.stringify(counts.passive)}; focal points above the fold `
    + `${counts.focal ?? 'not counted (no layout)'}; numbers not in the `
    + `brief ${JSON.stringify(counts.invented)}.`,
  'Banned patterns (LEDGER 4se, 4sh); a breach sets template.yes to '
    + 'true and is named in its reason: ' + judgeText(['visual', 'copy',
      'picture']),
  'Score each aspect from 0 to 10 as a senior creative director would, '
    + 'never as a beginner. Judge only what you see and read. A claim '
    + 'the brief does not hold scores nothing.', ...asked,
  'For each aspect name the visual elements you saw and the copy '
    + 'elements you read, then critique. Say whether the piece has a '
    + 'template look (stock layout any business could wear). Give three '
    + 'creative-director notes: concept, copy, art direction. Reply '
    + 'with one JSON object only, in this shape (n is a JSON number from '
    + '0 to 10, written 6 and not "6"): ' + JSON.stringify(shape)]
    .join('\n');
}

/** The faults as the contract counts them. */
export const faultsOf = (piece, brief, template) => ({ template,
  headline: piece.headline, ctas: piece.ctas, copy: piece.copy,
  brief: [...brief.facts, ...brief.results], focal: piece.focal?.count
    ?? null, hasResult: brief.results.length > 0,
  ...(piece.signed?.length ? { signed: piece.signed } : {}) });

/** One line of the judge's words, cut to what the contract holds. */
const text = (v, at, max = 500) => {
  if (typeof v !== 'string' || !v.trim()) {
    throw new Error(`rubric: ${at} is missing`);
  }
  return v.replace(/\s+/g, ' ').trim().slice(0, max);
};

/** The judge's answer as scores, critiques, template and notes; throws
 * on anything missing or out of range (never read as zero). */
export function parseCd(answer, aspects) {
  const m = /\{[\s\S]*\}/.exec(answer);
  if (!m) throw new Error('rubric: the answer had no JSON');
  const j = JSON.parse(m[0]);
  const scores = {};
  const critique = {};
  for (const a of aspects) {
    const s = j.scores?.[a];
    if (!(typeof s === 'number' && s >= 0 && s <= 10)) {
      throw new Error(`rubric: ${a} is missing or not 0 to 10`);
    }
    scores[a] = s;
    const k = j.critique?.[a] ?? {};
    critique[a] = { visual: text(k.visual, `${a}.visual`),
      copy: text(k.copy, `${a}.copy`),
      critique: text(k.critique, `${a}.critique`, 800) };
  }
  if (typeof j.template?.yes !== 'boolean') {
    throw new Error('rubric: template.yes is missing');
  }
  return { scores, critique, template: { yes: j.template.yes,
    reason: text(j.template.reason, 'template.reason', 300) },
  notes: { concept: text(j.notes?.concept, 'notes.concept', 600),
    copy: text(j.notes?.copy, 'notes.copy', 600),
    art: text(j.notes?.art, 'notes.art', 600) } };
}

export function median(xs) {
  const a = [...xs].sort((x, y) => x - y);
  const m = a.length >> 1;
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}

/** Runs as one reading: each aspect's median; a template look only when
 * most runs say so; the critique and notes of the run nearest the
 * median total (its own words, not a blend). */
export function aggregateCd(runs, aspects) {
  const scores = Object.fromEntries(aspects.map((a) => [a,
    median(runs.map((r) => r.scores[a]))]));
  const yes = runs.filter((r) => r.template.yes).length > runs.length / 2;
  const tot = (r) => aspects.reduce((t, a) => t + r.scores[a], 0);
  const mid = median(runs.map(tot));
  const near = [...runs].sort((x, y) => Math.abs(tot(x) - mid)
    - Math.abs(tot(y) - mid))[0];
  const own = runs.filter((r) => r.template.yes === yes);
  const t = (own.includes(near) ? near : own[0]).template;
  return { scores, template: { yes, reason: t.reason },
    critique: near.critique, notes: near.notes };
}

/** The verdict, as the contract accepts it (its figures are the
 * contract's own). Throws when the contract refuses it. */
export function buildCd({ kind, lang, judge, costUsd, piece, brief,
  runs, aspects }) {
  const r = aggregateCd(runs, aspects);
  const f = faultsOf(piece, brief, r.template.yes);
  const counts = c.marketingCdCount(f);
  const all = c.marketingCdAspectsOf(kind);
  const math = c.marketingCdMath(kind, f.hasResult, r.scores, counts,
    r.template.yes, c.marketingCdSigned(piece.headline, piece.signed));
  return c.MarketingCdVerdict.parse({ kind, lang, judge, runs: runs.length,
    costUsd, piece: { headline: piece.headline, ctas: piece.ctas,
      copy: piece.copy, facts: brief.facts, results: brief.results,
      focal: piece.focal ?? null,
      ...(piece.signed?.length ? { signedHeadlines: piece.signed } : {}) },
    critique: all.map((a) => aspects.includes(a) ? { aspect: a,
      score: r.scores[a], ...r.critique[a] } : { aspect: a, score: null,
      visual: 'not applicable', copy: 'not applicable',
      critique: 'not applicable: the brief holds no real result, so '
        + 'nothing here can be true and sourced; not scored, not zero' }),
    template: r.template, counts, math, notes: r.notes,
    pass: math.pass });
}

/** The rubric over `runs` calls of the seat. `ask(task, files)` is the
 * tool's metered Claude call; it returns { text, costUsd }. */
export async function judgeCd({ ask, files, kind, lang, judge, piece,
  brief, runs = 1 }) {
  const aspects = aspectsAsked(kind, brief.results);
  const task = cdTask({ kind, lang, piece, brief, aspects });
  const got = [];
  let costUsd = 0;
  for (let i = 0; i < runs; i++) {
    let r = await ask(task, files, i);
    costUsd += r.costUsd;
    try { got.push(parseCd(r.text, aspects)); } catch (e) {
      r = await ask(`${task}\n\nYour last answer broke the shape asked `
        + `for: ${e.message}\nAnswer again with the whole corrected JSON `
        + 'object, nothing else.', files, i);
      costUsd += r.costUsd;
      got.push(parseCd(r.text, aspects));
    }
  }
  return buildCd({ kind, lang, judge, costUsd, piece, brief, runs: got,
    aspects });
}
