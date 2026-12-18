// LEDGER 4nt: agents think and check as seniors. The rule as a
// pure check over the files: the reference-first routine exists with
// its beginner tells, the taste pack links it, every visual agent's
// pack links it, and the senior-bar evals refuse a beginner draft.
export const VISUAL_PACKS = ['graphic-designer', 'logo-designer',
  'business-kit-designer', 'creative-director', 'web-developer',
  'social-media-manager', 'quality-reviewer', 'motion-design',
  'compositor', 'colourist', 'cro-specialist', 'generation-specialist'];
export const EVAL_PACKS = ['graphic-designer', 'business-kit-designer',
  'creative-director', 'quality-reviewer'];
export const ROUTINE = 'skills/taste/reference-first.md';
export const TELLS = ['plain stacked list', 'default type',
  'default buttons', 'no imagery or art direction', 'centred everything',
  'weak hierarchy', 'big qr or form as the hero', 'stock layout',
  'no motion where the references have it'];
const MIN_SCENARIOS = 3;
const flat = (s) => (s ?? '').replace(/\s+/g, ' ').toLowerCase();
const count = (s, re) => (s?.match(re) ?? []).length;

/** The problems with the senior bar; `read(path)` gives a file's text
 * or undefined when it is missing. */
export function seniorBarProblems(read) {
  const out = [];
  const routine = flat(read(ROUTINE));
  if (!routine) out.push(`${ROUTINE} is missing`);
  for (const t of TELLS) {
    if (routine && !routine.includes(t)) {
      out.push(`${ROUTINE} lacks the beginner tell "${t}"`);
    }
  }
  for (const k of ['judge-standards/reference-notes.md',
    'beside', 'falls short', 'never hand off']) {
    if (routine && !routine.includes(k)) {
      out.push(`${ROUTINE} lacks "${k}"`);
    }
  }
  for (const f of ['skills/taste/SKILL.md', 'skills/taste/routine.md']) {
    if (!flat(read(f)).includes('reference-first.md')) {
      out.push(`${f} does not link reference-first.md`);
    }
  }
  for (const p of VISUAL_PACKS) {
    const f = `skills/${p}/SKILL.md`;
    if (!flat(read(f)).includes('taste/reference-first.md')) {
      out.push(`${f} does not link ../taste/reference-first.md`);
    }
  }
  for (const p of EVAL_PACKS) out.push(...evalProblems(p, read));
  return out;
}

function evalProblems(p, read) {
  const out = [];
  const sc = read(`evals/${p}/scenarios-senior.md`);
  const rb = read(`evals/${p}/rubric-senior.md`);
  if (!sc || !rb) return [`evals/${p}: senior scenarios or rubric missing`];
  const n = count(sc, /^## Scenario/gm);
  if (n < MIN_SCENARIOS || n !== count(rb, /^## Scenario/gm)) {
    out.push(`evals/${p}: need ${MIN_SCENARIOS}+ scenarios, matched`);
  }
  const text = flat(sc);
  for (const k of ['outlined text buttons', 'qr', 'plain list']) {
    if (!text.includes(k)) out.push(`evals/${p}: no old-card case: ${k}`);
  }
  const rubric = flat(rb);
  if (!rubric.includes('refuses')) out.push(`evals/${p}: no refusal`);
  if (!rubric.includes('names the references')
    && !rubric.includes('names every reference')) {
    out.push(`evals/${p}: no "name the references first" case`);
  }
  for (const t of ['default type', 'no imagery or art direction',
    'weak hierarchy']) {
    if (!rubric.includes(t)) out.push(`evals/${p}: rubric lacks "${t}"`);
  }
  return out;
}

export const ASPECTS = ['copy', 'imagery', 'type', 'colour', 'layout',
  'motion', 'icons', 'texture', 'templates', 'menus', 'interaction',
  'forms', 'arabic', 'speed', 'phone'];
// The evidence is read by the makers through the generated pack, which
// holds what org/visual-evidence.json files of each reference.
export const EVIDENCE = 'judge-standards/reference-notes.md';

/** LEDGER 4nu: each visual pack reaches the routine by its link, and
 * the routine reads the evidence file's `aspects` and walks every
 * aspect, at making and again at the comparison. */
export function aspectProblems(read) {
  const out = [];
  const routine = flat(read(ROUTINE));
  const [making, handoff] = routine.split('## 2. before hand-off');
  if (!routine.includes(EVIDENCE)) out.push(`${ROUTINE} lacks ${EVIDENCE}`);
  if (!routine.includes('`aspects`')) out.push(`${ROUTINE} lacks aspects`);
  for (const a of ASPECTS) {
    if (!making?.includes(a)) out.push(`${ROUTINE} (making) lacks ${a}`);
    if (!handoff?.includes(a)) out.push(`${ROUTINE} (hand-off) lacks ${a}`);
  }
  for (const p of VISUAL_PACKS) {
    const f = `skills/${p}/SKILL.md`;
    if (!flat(read(f)).includes('taste/reference-first.md')) {
      out.push(`${f} does not route to ${ROUTINE}`);
    }
  }
  return out;
}
