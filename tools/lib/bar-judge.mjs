// The blind comparison of the bar test (LEDGER 4qn): our concept set
// against the fresh set and, when given, the leaders' real first
// screens. Sets are shuffled by a seeded shuffle, relabelled A, B, C...
// and stripped of every mark that names their maker; the creative
// director's seat (org/runtime.json) ranks them. `oursWins` is true
// only when our set ranks first overall AND our best concept beats the
// fresh best. The owner's judging hold applies exactly as in the floor
// gate: assertJudgingOpen, then ensureReferences.
import { judgingObject } from './judging-object.mjs';
import fs from 'node:fs';
import { EYE_QUESTION } from './eye-question.mjs';
import { keptAsk } from './bar-keep.mjs';
import { shuffler } from './floor-run.mjs';
import { assertSees } from './seat-eyes.mjs';
import { CLIENT_NUMBER } from './job-number.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ['judge:page-layout'];

const CRITERIA = ['clarity of what the company is',
  'ambition and level against the best companies in the world', 'originality',
  'persuasion', "fit to the client's vision"];

export const JUDGE_SYSTEM = 'You are a world-class creative director '
  + 'judging landing-page concepts blind. You do not know who made '
  + 'which set. Judge only what is written.';

/** The creative director judges, blind: the reasons are never client
 * copy, so the copy gate does not read them. */
export const JUDGE_SEAT = 'creative-director';

export function seatModel(root = new URL('../../', import.meta.url)) {
  const rt = JSON.parse(fs.readFileSync(new URL('org/runtime.json', root),
    'utf8'));
  const m = rt.models?.['creative-director'];
  if (!m) throw new Error('org/runtime.json has no creative-director');
  return m;
}

const LETTERS = 'ABCDEFGHIJ';
const MARKS = /\b(ours|fresh|leaders?|mubinflow-marketing)\b/gi;

/** A concept's text without any mark of its maker: the kind words and
 * the caller's own ids (`strip`, e.g. a job or client id). */
export function stripMarks(text, strip = []) {
  const numbers = new RegExp(
    `\\b${CLIENT_NUMBER}(-J\\d{3,})?\\b`, 'g');
  let t = String(text).replace(MARKS, '').replace(numbers,
    '').replace(/\bINT-[\w-]+/g, '');
  for (const s of strip) t = t.split(s).join('');
  return t;
}

/** The concepts' pictures, blind: each file is renamed by its set's
 * label and concept number, so no name tells its maker. `pictures` is
 * { ours: [[file]], fresh: [[file]] } parallel to the sets. */
export function blindPictures(blind, key, pictures, visual) {
  const files = [];
  for (const s of blind) {
    s.concepts.forEach((_, i) => {
      const got = pictures?.[key[s.label]]?.[i] ?? [];
      if (visual) assertSees(got, `bar judge, concept ${s.label}${i + 1}`);
      got.forEach((f, k) => files.push({ ...f,
        name: `${s.label}${i + 1}-${k + 1}.png` }));
    });
  }
  return files;
}

/** Blind sets: shuffled, labelled A.., concepts numbered 1... The
 * `key` maps each label back to the set's kind; it never leaves the
 * caller. `sets` is { ours: [text], fresh: [text], leaders?: [text] }. */
export function blindSets(sets, seed, strip = []) {
  const kinds = Object.keys(sets).filter((k) => sets[k]?.length);
  if (!kinds.includes('ours') || !kinds.includes('fresh')) {
    throw new Error('the bar test needs an ours set and a fresh set');
  }
  const order = shuffler(seed)(kinds);
  const key = {};
  const blind = order.map((kind, i) => {
    key[LETTERS[i]] = kind;
    return { label: LETTERS[i],
      concepts: sets[kind].map((c) => stripMarks(c, strip)) };
  });
  return { blind, key };
}

/** The judge's task: only labelled sets and the client's vision. */
export function judgeTask({ blind, vision, siteUrl }) {
  const body = blind.map((s) => [`## Set ${s.label}`,
    ...s.concepts.map((c, i) => `### ${s.label}${i + 1}\n${c}`)]
    .join('\n\n')).join('\n\n');
  return [`The client's site: ${siteUrl ?? '(not given)'}`,
    `The client's own words: ${String(vision).trim()}`, '', EYE_QUESTION,
    `Judge on: ${CRITERIA.join('; ')}.`, '', body, '',
    'Reply with JSON only: {"setRanks":["<best label>", ...],'
    + '"conceptRanks":["<best concept id such as A2>", ...],'
    + '"reasons":{"<label>":"why it ranks where it does"}}. Every set '
    + 'and every concept appears exactly once.'].join('\n');
}

/** The judge's JSON, read; throws when it is not a full ranking. */
export function readRanks(text, blind) {
  const j = judgingObject(text ?? '');
  if (!j) throw new Error('the judge gave no JSON ranking');
  const labels = blind.map((s) => s.label).sort().join();
  const ids = blind.flatMap((s) => s.concepts.map((_, i) =>
    `${s.label}${i + 1}`)).sort().join();
  if ([...(j.setRanks ?? [])].sort().join() !== labels
    || [...(j.conceptRanks ?? [])].sort().join() !== ids) {
    throw new Error('the judge ranking is not complete');
  }
  return j;
}

/** Ranks mapped back to kinds, and the verdict. */
export function verdictOf(j, key) {
  const setOrder = j.setRanks.map((l) => key[l]);
  const conceptOrder = j.conceptRanks.map((id) => ({ kind: key[id[0]],
    concept: Number(id.slice(1)) }));
  const best = (k) => conceptOrder.findIndex((c) => c.kind === k);
  const oursWins = setOrder[0] === 'ours' && best('ours') < best('fresh');
  const reasons = Object.fromEntries(Object.entries(j.reasons ?? {})
    .map(([l, r]) => [key[l] ?? l, r]));
  return { oursWins, setOrder, conceptOrder, reasons };
}

/** Runs the blind test. `d.ask`, `d.ensure` replace the call and the
 * reference check (tests); the hold is checked first, always. */
export async function barJudge(input, d = {}) {
  const { assertJudgingOpen } = await import('./judging-hold.mjs');
  assertJudgingOpen('the blind bar test');
  if (d.ensure) await d.ensure();
  else {
    const { ensureReferences } = await import('./ensure-references.mjs');
    await ensureReferences({});
  }
  const { blind, key } = blindSets(input.sets, input.seed,
    input.strip);
  const task = judgeTask({ blind, vision: input.vision,
    siteUrl: input.siteUrl });
  const model = input.model ?? seatModel();
  const ask = d.ask ?? (async (q) => {
    const { claudeAsk } = await import('./claude-ask.mjs');
    return claudeAsk(q);
  });
  const { withUsage } = await import('./usage.mjs');
  // the judge sees the pixels of each concept (fix-seat-sees): blind
  // names, in the message after the cached system text
  const files = blindPictures(blind, key, input.pictures, input.visual);
  // only a ranking of the seat's own model that reads whole is kept
  const whole = (got) => {
    if (got.model && got.model !== model) return false;
    try { return !!readRanks(got.text, blind); } catch { return false; }
  };
  const kept = keptAsk(input.keep, (q) => withUsage({ actions: ACTIONS,
    job: input.job, step: 'bar-judge',
    service: input.service,
    role: JUDGE_SEAT, blind: true }, () => ask(q)), whole);
  const r = await kept({ channel: 'concept-judge', model,
    system: JUDGE_SYSTEM, task, ...(files.length ? { files } : {}) });
  if (r.model && r.model !== model) {
    throw new Error(`the judge seat is ${model}; answered by ${r.model}`);
  }
  return { ...verdictOf(readRanks(r.text, blind), key),
    costUsd: r.costUsd ?? 0, answer: r.text, task, callId: r.callId };
}
