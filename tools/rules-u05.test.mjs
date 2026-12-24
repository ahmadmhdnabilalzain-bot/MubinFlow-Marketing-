process.env.MF_USAGE_SERVICE ??= 'seo-geo';
// LEDGER 4mx, unit U05: the owner rules 4bu to 4cy that were text only.
// Each rule is a pure check on real files, run on the real repository
// and, in the same test, on a planted fault that it must refuse.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { leadEditRefusal } from './lead-edit-guard.mjs';
import { kindOf } from './lib/usage-kind.mjs';
import {
  gatedCommand, UsageRefusal, withUsage, writeCap, readFlags,
} from './lib/usage.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const has = (f) => fs.existsSync(path.join(ROOT, f));
const flat = (s) => s.replace(/\s+/g, ' ');
const tracked = () => execFileSync('git', ['ls-files'], { cwd: ROOT,
  encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter(Boolean);

// ---- 4bu: Apify is dropped (dependency deny) ----
export function apifyHits(files) {
  return files.filter((f) => /apify/i.test(f.text)).map((f) => f.name);
}
test('4bu: no manifest, lockfile or source names Apify', () => {
  const names = tracked().filter((f) => /(^|\/)package\.json$/.test(f)
    || f === 'pnpm-lock.yaml' || /^packages\/[^/]+\/src\//.test(f)
    || /^tools\/[^/]+\.mjs$/.test(f) && !/\.test\.mjs$/.test(f));
  const files = names.map((name) => ({ name, text: read(name) }));
  assert.deepEqual(apifyHits(files), []);
  const dep = '{"dependencies":{"apify-client":"^2.0.0"}}';
  assert.deepEqual(apifyHits([{ name: 'p/package.json', text: dep }]),
    ['p/package.json']);
});

// ---- 4bw: the lead builds nothing (hook) ----
const lead = (file, over = {}) => leadEditRefusal({ file, root: '/r',
  branch: 'claude/keen-hawking-x', role: undefined, ...over });
test('4bw: a lead edit outside LEDGER, HANDOVER, briefs is refused', () => {
  assert.match(lead('/r/tools/check-lines.mjs'), /lead builds nothing/);
  assert.match(lead('/r/packages/x/src/a.ts'), /4bw/);
  assert.match(lead('/r/docs/briefs/../plan/x.md'), /4bw/);
  for (const ok of ['LEDGER.md', 'HANDOVER.md', 'docs/briefs/w-x.md']) {
    assert.equal(lead(`/r/${ok}`), null, ok);
  }
});
test('4bw: a worker branch, MF_ROLE or a detached head may edit', () => {
  const f = '/r/tools/a.mjs';
  assert.equal(lead(f, { branch: 'claude/w-rules-u05' }), null);
  assert.equal(lead(f, { role: 'worker' }), null);
  assert.equal(lead(f, { branch: 'HEAD' }), null);
  assert.notEqual(lead(f, { branch: 'main' }), null);
});
test('4bw: gu-, fix- and w- branches are workers, others lead', () => {
  const f = '/r/tools/a.mjs';
  for (const b of ['claude/gu-ads-form', 'claude/fix-reach',
    'claude/gs-web-b']) {
    assert.equal(lead(f, { branch: b }), null, b);
  }
  for (const b of ['claude/magical-wright-yhgtbn', 'claude/fixer']) {
    assert.notEqual(lead(f, { branch: b }), null, b);
  }
});
test('4bw: cap- and rows- branches are workers; the lead is refused', () => {
  const f = '/r/tools/lib/x.mjs';
  for (const b of ['claude/cap-map-a', 'claude/rows-reach-b']) {
    assert.equal(lead(f, { branch: b }), null, b);
  }
  const b = 'claude/magical-wright-yhgtbn';
  assert.match(lead(f, { branch: b }), /4bw/);
  assert.notEqual(lead(f, { branch: 'claude/capital' }), null);
});
test('4bw: gap- branches are workers and may edit code', () => {
  assert.equal(lead('/r/tools/a.mjs', { branch: 'claude/gap-x' }), null);
});
test('4bw: settings.json wires the hook to the guard', () => {
  const s = JSON.parse(read('.claude/settings.json'));
  const h = s.hooks.PreToolUse.find((x) => /Edit/.test(x.matcher));
  assert.ok(h, 'no PreToolUse hook for Edit');
  for (const t of ['Edit', 'Write', 'NotebookEdit']) {
    assert.match(h.matcher, new RegExp(t));
  }
  assert.match(h.hooks[0].command, /tools\/lead-edit-guard\.mjs/);
  assert.ok(has('tools/lead-edit-guard.mjs'));
});
test('4bw: an in-session subagent of the lead may edit', () => {
  const f = '/r/tools/a.mjs';
  assert.equal(lead(f, { agentId: 'agent-1' }), null);
  assert.notEqual(lead(f), null);
});
function hookRun(branch, file, extra = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lead-hook-'));
  const git = (...a) => execFileSync('git', a, { cwd: dir });
  git('init', '-q', '-b', branch);
  const input = JSON.stringify({ cwd: dir, tool_name: 'Edit',
    tool_input: { file_path: path.join(dir, file) }, ...extra });
  const r = spawnSync('node', [path.join(ROOT, 'tools',
    'lead-edit-guard.mjs')], { input, encoding: 'utf8' });
  fs.rmSync(dir, { recursive: true, force: true });
  return r;
}
test('4bw: the hook exits 2 for a lead edit, 0 otherwise', () => {
  const bad = hookRun('claude/keen-hawking-x', 'tools/a.mjs');
  assert.equal(bad.status, 2, bad.stderr);
  assert.match(bad.stderr, /LEDGER 4bw/);
  assert.equal(hookRun('claude/keen-hawking-x', 'LEDGER.md').status, 0);
  assert.equal(hookRun('claude/w-x', 'tools/a.mjs').status, 0);
  // a subagent call carries agent_id in the hook input
  assert.equal(hookRun('claude/keen-hawking-x', 'tools/a.mjs',
    { agent_id: 'a1b2c3' }).status, 0);
});

// ---- 4cm: judge rubrics score the work, not the paperwork ----
const PAPERWORK = new RegExp('\\b(contracts?|insurance|accreditation'
  + '|certificat\\w+|years in business|company size|price|fees?)\\b', 'i');
export function rubricProblems(text) {
  return text.split('\n').filter((l) => /^\d+\.\s+\*\*/.test(l))
    .filter((l) => PAPERWORK.test(l)).map((l) => `scored: ${l}`);
}
export function judgeBriefProblems(text) {
  const t = flat(text);
  return ['judges score the work, not the paperwork',
    'better than what a global brand in this category publishes']
    .filter((p) => !t.includes(p)).map((p) => `missing: ${p}`);
}
test('4cm: no score line is paperwork; the judge brief keeps the bar', () => {
  assert.deepEqual(rubricProblems(read('skills/taste/score-sheet.md')),
    []);
  assert.match(read('skills/taste/score-sheet.md'), /Beats the benchmark/);
  assert.deepEqual(judgeBriefProblems(
    read('docs/briefs/enterprise-readiness.md')), []);
  assert.equal(rubricProblems('14. **Insurance.** Is cover held?').length,
    1);
  assert.equal(judgeBriefProblems('judges score the contracts').length, 2);
});

// ---- 4cn, 4cg: paid generation only for the owner's own site ----
const GENERATING = new Set(['pictures', 'video', 'voice']);
export const ALLOWED_JOB = /^(INT-[a-z0-9][a-z0-9-]*|C-0001-J\d{3})$/;
/** One lab fixture of 2026-12-16 (1 voice character, USD 0.00004, job
 * C-9999-J001) predates this check; it may not be joined by another. */
export const KNOWN = new Set(['1QF98mZKX3eG7tErqLh0']);
export function generationOffList(lines) {
  return lines.filter((l) => GENERATING.has(l.kind ?? kindOf(l)))
    .filter((l) => !ALLOWED_JOB.test(l.job) && !KNOWN.has(l.requestId))
    .map((l) => l.job);
}
const usageLines = () => tracked().filter((f) => /\/usage\.jsonl$/.test(f))
  .flatMap((f) => read(f).split('\n').filter(Boolean).map(JSON.parse));
test('4cn: committed paid generation belongs to INT jobs or client zero',
  () => {
    assert.ok(usageLines().length > 0, 'no usage logs to check');
    assert.deepEqual(generationOffList(usageLines()), []);
    const bad = [{ job: 'C-0002-J001', provider: 'higgsfield',
      model: 'seedance-video' }];
    assert.deepEqual(generationOffList(bad), ['C-0002-J001']);
  });
test('4cn: the paid-generation gate is closed until the owner opens it',
  () => {
    const g = JSON.parse(read('org/gate.json'));
    assert.equal(g.paidGeneration, 'closed');
    assert.match(flat(read('docs/assessment/production/test-plan.md')),
      /Nothing here has been run/);
  });
test('4cg: no client other than client zero has a committed job', () => {
  const jobs = new Set(usageLines().map((l) => l.job)
    .filter((j) => /^C-\d{4}-J/.test(j)));
  const real = [...jobs].filter((j) => !/^C-(0001|9999)-/.test(j));
  assert.deepEqual(real, []);
});

// ---- 4cp: the taste pack cites the reference study ----
export function tasteProblems(read1, exists) {
  const e = [];
  const bench = read1('skills/taste/benchmark.md');
  if (!bench.includes('docs/benchmarks/standard.md')) {
    e.push('benchmark.md does not cite docs/benchmarks/standard.md');
  }
  for (const f of ['skills/quality-reviewer/SKILL.md',
    'skills/creative-director/SKILL.md']) {
    if (!/skills\/taste|\(\.\.\/taste\/|taste\//.test(read1(f))) {
      e.push(`${f} does not cite the taste pack`);
    }
  }
  for (const m of bench.matchAll(/docs\/benchmarks\/[\w./-]+\.md/g)) {
    if (!exists(m[0])) e.push(`cited file missing: ${m[0]}`);
  }
  return e;
}
test('4cp: taste cites the study; judges and makers cite taste', () => {
  assert.deepEqual(tasteProblems(read, has), []);
  assert.ok(tasteProblems(() => 'nothing', () => false).length >= 3);
});

// ---- 4cq: the launch switch is tied to the routes ----
export function launchProblems({ gate, routes, gaps, proofs }) {
  const e = [...gaps].filter((g) => !routes.has(g))
    .map((g) => `gap ${g} has no route file`);
  if (gate !== 'closed') {
    for (const r of routes) {
      if (!proofs.has(r)) e.push(`launch open, route ${r} not proven`);
    }
  }
  return e;
}
const idsIn = (dir, re) => new Set(fs.readdirSync(path.join(ROOT, dir))
  .map((f) => re.exec(f)?.[1]).filter(Boolean));
test('4cq: every gap has a route; the gate opens only on proofs', () => {
  const routes = idsIn('docs/benchmarks/routes', /^([ga]\d+)-/);
  const gaps = new Set();
  for (const f of ['capability-gaps.md', 'capability-gaps-2.md']) {
    for (const m of read(`docs/benchmarks/${f}`)
      .matchAll(/^## ([GA]\d+)\./gm)) gaps.add(m[1].toLowerCase());
  }
  const proofs = has('docs/benchmarks/gate')
    ? idsIn('docs/benchmarks/gate', /^([ga]\d+)/) : new Set();
  const gate = JSON.parse(read('org/gate.json')).paidGeneration;
  assert.ok(routes.size >= 20 && gaps.size >= 20);
  assert.deepEqual(launchProblems({ gate, routes, gaps, proofs }), []);
  assert.equal(launchProblems({ gate: 'open', routes, gaps,
    proofs: new Set() }).length, routes.size);
  assert.equal(launchProblems({ gate: 'closed', routes: new Set(),
    gaps, proofs }).length, gaps.size);
});

// ---- 4cr, 4ct: a report per studied piece, kept for good ----
const RAW = 'docs/benchmarks/raw';
const ASPECTS = { music: /music/i, voice: /voice/i,
  captions: /caption|subtitle/i, effects: /effect/i,
  transitions: /transition/i };
export const HANDLES = fs.readdirSync(path.join(ROOT, RAW)).sort();
const piecesOf = (h) => {
  const d = JSON.parse(read(`${RAW}/${h}/data.json`));
  return d.pieces ?? Object.values(d);
};
export function pieceProblems(h, pieces, report) {
  const e = [];
  for (const p of pieces) {
    const t = report(p.id);
    if (!t || t.length < 200) { e.push(`${h}/${p.id}: no report`); continue; }
    if (p.duration_s == null) continue;
    for (const [a, re] of Object.entries(ASPECTS)) {
      if (!re.test(t)) e.push(`${h}/${p.id}: no ${a}`);
    }
  }
  return e;
}
const reportOf = (h) => (id) => has(`${RAW}/${h}/gemini/${id}.md`)
  ? read(`${RAW}/${h}/gemini/${id}.md`) : '';
test('4cr: every pulled piece has a report; film covers every aspect', () => {
  assert.equal(HANDLES.length, 25);
  const e = HANDLES.flatMap((h) => pieceProblems(h, piecesOf(h),
    reportOf(h)));
  assert.deepEqual(e, []);
  const film = [{ id: 'x', duration_s: 20 }];
  assert.equal(pieceProblems('h', film, () => '').length, 1);
  assert.equal(pieceProblems('h', film, () => 'music '.repeat(60))
    .length, 4);
});
const MEDIA = /\.(mp4|mov|webm|m4a|mp3|wav|jpe?g|png|webp|gif)$/i;
export function keptProblems(h, exists, names) {
  const e = ['data.json', 'cost.md'].filter((f) => !exists(`${h}/${f}`))
    .map((f) => `${h}: ${f} missing`);
  if (!exists(`${h}/gemini`)) e.push(`${h}: gemini answers missing`);
  return e.concat(names.filter((n) => MEDIA.test(n))
    .map((n) => `${n}: media file stored`));
}
test('4ct: each account keeps its data, cost log, answers and report',
  () => {
    const e = HANDLES.flatMap((h) => keptProblems(h, (f) => has(`${RAW}/${f}`),
      []));
    for (const h of HANDLES) {
      if (!has(`docs/benchmarks/${h}.md`)) e.push(`${h}: no report`);
    }
    const media = tracked().filter((f) => f.startsWith('docs/benchmarks/')
      && MEDIA.test(f));
    assert.deepEqual(e.concat(media), []);
    assert.equal(keptProblems('h', () => false, ['h/a.mp4']).length, 4);
  });

// ---- 4cs: other agencies' fees are not a measure ----
export const FEE_PINS = [
  ['skills/quality-reviewer/checklists/set-consistency.md',
    "no comparison with other agencies' prices"],
  ['skills/account-manager/checklists/client-facing-pages.md',
    'Prices of other agencies are never quoted or compared'],
];
export function pinProblems(pins, text) {
  return pins.filter(([f, line]) => !flat(text(f)).includes(line))
    .map(([f, line]) => `${f}: lost the line "${line}"`);
}
test('4cs: the no-fee-comparison lines stay; rubrics do not score price',
  () => {
    assert.deepEqual(pinProblems(FEE_PINS, read), []);
    assert.equal(pinProblems(FEE_PINS, () => 'cheaper than others').length,
      2);
    for (const f of ['skills/taste/score-sheet.md',
      'skills/quality-reviewer/frameworks/critique-rubric.md']) {
      assert.doesNotMatch(read(f), /other agencies'? (fees|prices)/i, f);
    }
  });

// ---- 4cv: the fields the 25 accounts do not cover ----
/** Field -> accounts that study it. Empty: not studied yet (the lead
 * picks accounts; more credits are the owner's call, 4cv, 4cw). */
export const FIELD_STUDIES = {
  'clinics and aesthetics': [], 'beauty and perfume': [],
  'fashion retail': [], 'hotels and hospitality': [],
  'fine dining and cafés': ['costacoffeeuae', 'starbucksuae'],
  'schools and training': [], 'banks and fintech': [], 'telecom': [],
  'e-commerce and supermarkets': [], 'home and interiors': ['2pdesigners'],
  'events': ['etihadarena.ae'], 'B2B and industry': [],
  'government and semi-government services': [],
};
/** Only ever lowered, as a field gains a study. */
export const UNCOVERED_MAX = 10;
export function fieldProblems(ledgerFields, map, exists) {
  const e = ledgerFields.filter((f) => !(f in map))
    .map((f) => `field not tracked: ${f}`);
  for (const f of Object.keys(map)) {
    if (!ledgerFields.includes(f)) e.push(`not a ledger field: ${f}`);
    for (const h of map[f]) {
      if (!exists(`docs/benchmarks/${h}.md`)) e.push(`${f}: no study ${h}`);
    }
  }
  const open = Object.values(map).filter((v) => v.length === 0).length;
  if (open > UNCOVERED_MAX) e.push(`${open} uncovered, over the ratchet`);
  return e;
}
const ledgerFields = () => {
  // The lead's text of 4cv sits in docs/ledger/readings (LEDGER 4uh).
  const dir = 'docs/ledger/readings';
  const t = flat(fs.readdirSync(path.join(ROOT, dir))
    .map((f) => read(`${dir}/${f}`)).join('\n'));
  const m = /### 4cv\..*?Fields: (.*?)\. Needs more/.exec(t);
  assert.ok(m, 'the 4cv field list was not found in the ledger readings');
  return m[1].split(', ');
};
test('4cv: every ledger field is tracked, covered or listed uncovered',
  () => {
    const fields = ledgerFields();
    assert.equal(fields.length, 13);
    assert.deepEqual(fieldProblems(fields, FIELD_STUDIES, has), []);
    const open = Object.entries(FIELD_STUDIES).filter(([, v]) => !v.length)
      .map(([k]) => k);
    console.log(`4cv uncovered fields (${open.length}): ${open.join('; ')}`);
    assert.equal(fieldProblems([...fields, 'ports'], FIELD_STUDIES, has)
      .length, 1);
    assert.equal(fieldProblems(fields, { ...FIELD_STUDIES,
      telecom: ['nobody'] }, () => false).length, 5);
  });

// ---- 4cy: proof by two or three posts, spend capped near USD 50 ----
export const PROOF_CEILING_USD = 50;
export function proofCapProblems(caps) {
  return caps.filter((c) => /proof/i.test(c.job)
    && !(c.capUsd <= PROOF_CEILING_USD))
    .map((c) => `${c.job}: cap ${c.capUsd} over ${PROOF_CEILING_USD}`);
}
test('4cy: no proof job is capped over USD 50; the gate stays closed', () => {
  const caps = tracked().filter((f) => /order-file\/cap\.json$/.test(f))
    .map((f) => ({ job: f, capUsd: JSON.parse(read(f)).capUsd }));
  assert.deepEqual(proofCapProblems(caps), []);
  assert.equal(proofCapProblems([{ job: 'INT-proof-1', capUsd: 360 }])
    .length, 1);
  assert.equal(JSON.parse(read('org/gate.json')).paidGeneration, 'closed');
});
test('4cy, 4ys: the call passing USD 50 is flagged, not stopped', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'proof-cap-'));
  const dir = path.join(root, 'internal', 'INT-proof-posts');
  fs.mkdirSync(dir, { recursive: true });
  writeCap(dir, PROOF_CEILING_USD);
  // A capped seat: Claude runs uncapped during the build (LEDGER 4nd).
  const spec = { provider: 'google', model: 'gemini-4-neon',
    estimateUsd: 10 };
  let sent = 0;
  const one = () => withUsage({ job: 'INT-proof-posts', step: 'post',
    role: 'creative-director', root }, () => gatedCommand(spec,
    async () => { sent++; return { costUsd: 10 }; }));
  for (let i = 0; i < 5; i++) await one();
  assert.equal(readFlags(dir).length, 0);
  await one();
  assert.equal(sent, 6);
  assert.equal(readFlags(dir).length, 1);
  fs.rmSync(root, { recursive: true, force: true });
});

// ---- 4cg: the walk of any client but the owner's site is refused ----
test('4cg: the service walk is gated on the owner-site flag', () => {
  const g = JSON.parse(read('org/gate.json'));
  assert.equal(g.ownerSiteFirst, 'building');
  assert.ok(g.ownerSiteClient, 'the owner-site client is named');
  const host = read('packages/host-prod/src/service-host.ts');
  const at = host.indexOf('walk: async');
  const call = host.indexOf('ownerSiteGate(r.client', at);
  const open = host.indexOf('opened(h, r.client)', at);
  assert.ok(call > at && call < open, 'the gate runs before the walk');
});
