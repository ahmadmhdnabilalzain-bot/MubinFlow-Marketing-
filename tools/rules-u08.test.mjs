// Unit U08 of the ledger build-out (LEDGER 4mx). Each rule is a small
// checker over the real file; the test runs it on the real file (must
// pass) and on a copy with the rule removed (must fail: the planted
// fault). 4fk, 4fl, 4fo, 4fr, 4fv are lead conduct: held by what the
// standing documents and settings can show, nothing more.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { runtimeProblems } from './lib/claude-only.mjs';

const read = (f) => fs.readFileSync(f, 'utf8');
// HANDOVER.md plus its archive (4up moved older sections out).
const readHand = () => read('HANDOVER.md') + '\n'
  + read('docs/history/handover-archive.md');
const flat = (t) => t.replace(/\*/g, '').replace(/\s+/g, ' ');
const missing = (text, pats) => pats.filter((p) => !p.test(flat(text)));
const runtime = () => JSON.parse(read('org/runtime.json'));

// 4fn, 4sq: Opus writes exams, up to 30 sessions, no fast mode, workers on
// Sonnet; 4vd: up to 30 (CLAUDE.md lead step 3 and the handover section F).
// 4yp: a new sub-session is on Sonnet 5.6.
const WORKERS = [/up to 30 \(4vd\)/, /No sub-session runs Opus/,
  /Never the fast mode/, /Sonnet 5\.6/];
const HANDOVER_WORKERS = [
  /Sonnet workers \(never Opus, never fast mode, up to 20\)/,
  /Never fast mode\. Up to 20 sessions/];

test('4fn: CLAUDE.md and HANDOVER.md hold the worker rules', () => {
  assert.deepEqual(missing(read('CLAUDE.md'), WORKERS), []);
  assert.deepEqual(missing(readHand(), HANDOVER_WORKERS), []);
});

test('4fn: dropping "up to 20" or "never fast mode" is caught', () => {
  const c = read('CLAUDE.md');
  assert.ok(missing(c.replace('up to 30 (4vd)', 'up to 5'),
    WORKERS).length);
  assert.ok(missing(c.replace('Never the fast mode.', ''), WORKERS).length);
  assert.ok(missing(c.replace('Sonnet 5.6', 'Sonnet 5.5'),
    WORKERS).length);
  const h = readHand();
  assert.ok(missing(h.replace('never fast mode', 'fast mode ok'),
    HANDOVER_WORKERS).length);
});

/** Briefs: no worker brief switches the fast mode on. A line that
 * names it must refuse it. */
export function fastModeLines(text) {
  return text.split('\n').filter((l) => /\bfast[- ]mode\b|\/fast\b/i
    .test(l) && !/\b(never|no|not|without|off|don't|do not)\b/i.test(l));
}

test('4fn: no brief asks for the fast mode', () => {
  const bad = [];
  for (const f of fs.readdirSync('docs/briefs')) {
    if (!f.endsWith('.md')) continue;
    for (const l of fastModeLines(read(`docs/briefs/${f}`))) {
      bad.push(`${f}: ${l.trim()}`);
    }
  }
  assert.deepEqual(bad, []);
  assert.equal(fastModeLines('Run in fast mode for speed.').length, 1);
  assert.equal(fastModeLines('Never fast mode.').length, 0);
});

// 4fr: model by difficulty. The runner config holds Opus and Sonnet
// only, and Haiku only on a seat named as mechanical (claude-only
// holds the same; this is the 4fr statement of it).
test('4fr: runtime.json holds no Haiku off a mechanical seat', () => {
  assert.deepEqual(runtimeProblems(runtime()), []);
  const bad = runtime();
  bad.models.copywriter = 'claude-haiku-5-5';
  assert.ok(runtimeProblems(bad).length, 'a Haiku agent must be refused');
});

test('4fr: Opus is for the named set; every other agent is Sonnet', () => {
  const OPUS_SET = ['client-onboarding', 'creative-director',
    'film-editor', 'generation-specialist', 'graphic-designer',
    'managing-director', 'marketing-strategist', 'quality-reviewer'];
  const m = runtime().models;
  for (const [id, model] of Object.entries(m)) {
    const want = OPUS_SET.includes(id) ? 'claude-opus-5-6'
      : 'claude-sonnet-5-6';
    assert.equal(model, want, `${id} runs ${model}, expected ${want}`);
  }
});

const CONDUCT = [/Haiku for mechanical work/, /Never fast mode/];
test('4fr: HANDOVER.md keeps "Haiku for mechanical work"', () => {
  assert.deepEqual(missing(readHand(), CONDUCT), []);
  const bad = readHand().replace('Haiku for mechanical', 'Opus for');
  assert.ok(missing(bad, CONDUCT).length);
});

// 4hg: every agent runs Sonnet but the managing director, client
// onboarding (4lf; the account manager is Sonnet, 5bn), the creative director
// (4na) and the final-prompt
// writers (generation-specialist, graphic-designer), and the film editor,
// who took the colour, sound and compositing work (owner, 25 Dec 2026).
test('4hg: the Opus set is these eight and the runner note says so', () => {
  const opus = Object.entries(runtime().models)
    .filter(([, v]) => v === 'claude-opus-5-6').map(([k]) => k).sort();
  assert.deepEqual(opus, ['client-onboarding', 'creative-director',
    'film-editor', 'generation-specialist', 'graphic-designer',
    'managing-director', 'marketing-strategist', 'quality-reviewer']);
  assert.match(flat(runtime().note.join(' ')),
    /Opus: MD, prompt writers \(4hg\)/);
  const bad = runtime();
  bad.models['project-manager'] = 'claude-opus-5-6';
  const got = Object.entries(bad.models)
    .filter(([, v]) => v === 'claude-opus-5-6').length;
  assert.equal(got, 9, 'an extra Opus agent changes the set');
});

// 4fl: use the installed skills and plugins without asking.
const TOOLBOX = [/Check the toolbox\. Look for a skill or plugin/,
  /installed skills, then the Claude plugin library, then GitHub/,
  /install what helps, name it in the brief/];
test('4fl: the lead step "check the toolbox" stays, with its order', () => {
  assert.deepEqual(missing(read('CLAUDE.md'), TOOLBOX), []);
  const bad = read('CLAUDE.md').replace('Check the toolbox.', 'Ask first.');
  assert.ok(missing(bad, TOOLBOX).length);
  assert.match(readHand(), /4fl/);
});

// 4fo: the owner hears only when a whole step is done.
const ONLY_DONE = [/Report to the owner only when a whole step is done/,
  /which decision, if any, is theirs \(4fo\)/];
test('4fo: HANDOVER.md tells the lead to report only when done', () => {
  assert.deepEqual(missing(readHand(), ONLY_DONE), []);
  const bad = readHand()
    .replace('only when a whole step is done', 'after every step');
  assert.ok(missing(bad, ONLY_DONE).length);
  assert.match(read('CLAUDE.md'), /Report in short plain text/);
});

// 4fv: the agents first, the app after the gate.
const ORDER = [
  /App features \(4fs, 4ft, 4fu\) and visuals \| only after the gate/,
  /The gate: all exams pass/];
test('4fv: HANDOVER.md keeps the order, and the gate is closed', () => {
  assert.deepEqual(missing(readHand(), ORDER), []);
  const bad = readHand().replace('only after the gate', 'now');
  assert.ok(missing(bad, ORDER).length);
  assert.equal(JSON.parse(read('org/gate.json')).paidGeneration, 'closed');
});

// 4fk: marks and causes stay in the private exams repository; no pack
// or brief carries a marking key or a mark sheet (heldout-leak holds
// the text shapes; this holds the tracked file names).
export function markFiles(names) {
  const re = new RegExp('(^|/)(marks-e\\d|marking[-_]key|answer[-_]key'
    + '|mark[-_]scheme)([-_.][^/]*)?$', 'i');
  return names.filter((n) => re.test(n));
}
test('4fk: no mark sheet or marking key is tracked in this repository', () => {
  const names = execFileSync('git', ['ls-files'], { encoding: 'utf8',
    maxBuffer: 1 << 28 }).split('\n').filter(Boolean);
  assert.deepEqual(markFiles(names), []);
  assert.deepEqual(markFiles(['evals/x/marks-e1.md']),
    ['evals/x/marks-e1.md']);
  assert.deepEqual(markFiles(['skills/a/answer-key.md']),
    ['skills/a/answer-key.md']);
});
test('4fk: HANDOVER.md records the Sonnet markers and the private repo', () => {
  assert.match(flat(readHand()), /4fk/);
  // The lead's text of 4fk sits in docs/ledger/readings (LEDGER 4uh).
  const readings = fs.readdirSync('docs/ledger/readings')
    .map((f) => read(`docs/ledger/readings/${f}`)).join('\n');
  assert.match(flat(readings),
    /Marks and causes stay in the private `mubinflow-exams` repository/);
});

// 4ga and 4gc: the price of outside talent (4hp replaced the 4ga
// bands): their price plus a flat 20 per cent, never x 5; a shoot is
// its lines plus 20 per cent. The sign-ups are not built (4fv).
test('4ga/4gc: the creator and shoot prices are flat 20 per cent', async () => {
  const { creatorPrice, shootPrice } = await import(
    '../skills/quality-reviewer/scripts/creator-price.mjs');
  for (const p of [100, 499, 500, 2500, 5000, 10000, 10001, 40000]) {
    const r = creatorPrice(p);
    assert.ok(Math.abs(r.client - p * 1.2) < 1e-6, `price ${p}`);
    assert.ok(Math.abs(r.margin - p * 0.2) < 1e-6, `margin ${p}`);
  }
  assert.equal(shootPrice([800, 450, 250]).margin, 300);
  assert.notEqual(creatorPrice(300).client, 600, 'old 4ga band');
  assert.notEqual(creatorPrice(300).client, 300 * 5, 'never x 5');
});

// 4fq: UAE only. A ratchet over the packs, agents and org data: the
// legacy mentions below (mostly "decline this request" trigger lists)
// may only shrink; any new mention of another country fails. Cleaning
// the territory lines in the costing and creative packs is the rest.
const OTHER = new RegExp('\\b(Saudi|KSA|Riyadh|Jeddah|Oman|Muscat|Qatar|Doha'
  + '|Kuwait|Bahrain|Manama|GCC)\\b', 'gi');
const LEGACY = {
  // A studied site's footer; frozen until the floor step reruns (4ua).
  'skills/web-developer/library/floor/construction.md': 1,
  'skills/costing/library/g5/talent-usage-and-buyouts.md': 2,
  'skills/creative-director/SKILL.md': 1,
  'skills/creative-director/frameworks/scope-and-automated-review.md': 2,
  'skills/film-producer/SKILL.md': 3, 'skills/film-producer/uae.md': 1,
  'skills/generation-specialist/SKILL.md': 1,
  'skills/gulf-reader/SKILL.md': 1,
  'skills/gulf-reader/frameworks/locale-data-and-nlp-releases.md': 1,
  'skills/gulf-reader/library/l10/usage-check-recipes.md': 5,
  'skills/marketing-analyst/SKILL.md': 2,
  'skills/marketing-strategist/uae.md': 1, 'skills/ppc-specialist/SKILL.md': 2,
  'skills/trends/SKILL.md': 2, 'skills/uae-market/SKILL.md': 6,
  'skills/uae-market/scope.md': 1,
};
export function countryGrowth(counts, legacy) {
  return Object.entries(counts).filter(([f, n]) => n > (legacy[f] ?? 0))
    .map(([f, n]) => `${f}: ${n} mentions, allowed ${legacy[f] ?? 0}`);
}
function countryCounts() {
  const names = execFileSync('git', ['ls-files', 'skills', 'agents', 'org'],
    { encoding: 'utf8', maxBuffer: 1 << 28 }).split('\n')
    .filter((f) => /\.(md|json|mjs)$/.test(f)
      && !/sources\.md$|templates\/|ledger-|rules-register/.test(f)
      && !/taste\/library\/logos|knowledge-pool/.test(f));
  const out = {};
  for (const n of names) {
    const c = (read(n).match(OTHER) || []).length;
    if (c) out[n] = c;
  }
  return out;
}
test('4fq: no pack or agent gains a mention of another country', () => {
  const counts = countryCounts();
  assert.deepEqual(countryGrowth(counts, LEGACY), []);
  for (const f of Object.keys(LEGACY)) {
    assert.ok(counts[f], `${f} is clean now: remove it from LEGACY`);
  }
  assert.equal(countryGrowth({ 'skills/x/SKILL.md': 1 }, LEGACY).length, 1);
});
