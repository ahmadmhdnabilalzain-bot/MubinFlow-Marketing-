// Checks that unit G1 landed (LEDGER 4gs, 4gt, 4gw, 4gx): platform set-up
// and tracking, for client-onboarding and performance-lead.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { checkSpf, checkDmarc } from
  '../skills/client-onboarding/scripts/dns-auth-check.mjs';
import { evaluate } from '../skills/performance-lead/scripts/alert-check.mjs';

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACKS = {
  co: {
    dir: 'skills/client-onboarding', evals: 'evals/client-onboarding',
    index: 'g1-index.md',
    methods: ['frameworks/setup-google.md', 'frameworks/setup-meta.md',
      'frameworks/setup-other-platforms.md',
      'frameworks/setup-domain-email.md'],
    playbook: 'playbooks/platform-setup-and-audit.md',
    checklist: 'checklists/tracking-audit.md',
    examples: ['examples/g1-setup-marsa-dental.md',
      'examples/g1-setup-zaitoon-bakery.md'],
    script: 'scripts/dns-auth-check',
  },
  pl: {
    dir: 'skills/performance-lead', evals: 'evals/performance-lead',
    index: 'library/g1/index.md',
    methods: ['library/g1/conversion-setup-by-platform.md',
      'library/g1/attribution-windows-consent.md',
      'library/g1/bigquery-ad-data.md'],
    playbook: 'library/g1/alert-rules.md',
    examples: ['library/g1/example-rawda-alerts.md',
      'library/g1/example-marsa-conversion-plan.md'],
    script: 'scripts/alert-check',
  },
};
const rd = (p) => fs.readFileSync(p, 'utf8');

for (const [id, c] of Object.entries(PACKS)) {
  const read = (f) => rd(path.join(c.dir, f));
  const all = [...c.methods, c.playbook, ...c.examples,
    ...(c.checklist ? [c.checklist] : [])];

  test(`${id}: files exist, dated, sourced from pages read today`, () => {
    const sources = read('sources.md');
    let tags = 0;
    for (const f of all) {
      const text = read(f);
      assert.match(text, /^Verified: 2026-12-1[34]/m, f);
      for (const s of new Set(text.match(/\[S56\d\d\]/g) || [])) {
        tags += 1;
        const n = s.slice(1, -1);
        const block = (sources.split(`## ${n}\n`)[1] || '')
          .split('\n## ')[0];
        assert.match(block, /retrieved: 2026-12-1[34]/, `${f} ${n}`);
      }
    }
    assert.ok(tags >= 6, `${id} cites too few S56xx sources`);
  });

  test(`${id}: methods carry rule, depart, trap and a Choosing part`, () => {
    for (const f of c.methods) {
      const t = read(f);
      assert.ok(/choosing/i.test(t), `${f} lacks Choosing`);
      assert.ok(/trap/i.test(t), `${f} lacks a trap`);
      assert.ok(/depart|misfit|does not fit/i.test(t), `${f} lacks departure`);
      assert.ok((OWN.test(t) || /\[judgment\]/.test(t)) || id === 'co', f);
    }
    assert.ok(/Quality gate/.test(read(c.playbook)), 'playbook lacks gate');
  });

  test(`${id}: examples are fictional and give their reasons`, () => {
    for (const f of c.examples) {
      const t = read(f);
      assert.ok(/fictional/i.test(t), `${f} must say fictional`);
      assert.ok(/Choosing, written down/.test(t), `${f} lacks reasons`);
    }
  });

  test(`${id}: the script has a test with an edge case`, () => {
    const s = path.join(c.dir, `${c.script}.mjs`);
    const t = path.join(c.dir, `${c.script}.test.mjs`);
    assert.ok(fs.existsSync(s) && fs.existsSync(t));
    const body = rd(t);
    assert.ok((body.match(/^test\(/gm) || []).length >= 2);
    assert.ok(/edge/i.test(body), 'one test must be an edge case');
  });

  test(`${id}: evals hold 30 keyed questions, depth, selection`, () => {
    const files = fs.readdirSync(c.evals)
      .filter((f) => /^g1-questions/.test(f));
    let text = '';
    for (const f of files) {
      const body = rd(path.join(c.evals, f));
      assert.ok(body.split('\n').length <= 300, `${f} over 300 lines`);
      text += body;
    }
    const heads = text
      .match(/^### G1-Q\d+ \((core|expert|selection)\)/gm) || [];
    assert.ok(heads.length >= 30, `${heads.length} questions`);
    const n = (k) => heads.filter((h) => h.includes(`(${k})`)).length;
    assert.ok(n('selection') >= 6, 'selection questions');
    assert.ok((n('expert') + n('selection')) * 3 >= heads.length,
      'depth');
    assert.equal((text.match(/Expected answer:/g) || []).length, heads.length);
    assert.equal((text.match(/^File: `/gm) || []).length, heads.length);
  });

  test(`${id}: index links every file and SKILL routes it, within 250`, () => {
    const skill = read('SKILL.md');
    assert.ok(skill.trimEnd().split('\n').length <= 250);
    const router = skill.split('## Router')[1];
    assert.ok(router.includes(c.index));
    const idx = read(c.index);
    const base = path.dirname(c.index);
    for (const f of [...all, `${c.script}.mjs`]) {
      const rel = path.relative(base, f).replace(/\\/g, '/');
      assert.ok(idx.includes(rel) || idx.includes(path.basename(f)),
        `${c.index} does not name ${f}`);
    }
    assert.ok(router.trim().split('\n').pop().includes('G1')
      || router.includes('G1 index'), 'router item');
  });
}

test('the DNS script flags what a senior checks', () => {
  const two = checkSpf(['v=spf1 include:a.ae ~all',
    'v=spf1 include:b.ae ~all']);
  assert.ok(two.some((r) => r.level === 'ERROR'));
  assert.equal(checkDmarc('v=DMARC1; p=reject; rua=mailto:a@b.ae').length, 0);
});

test('the alert script catches a break and clears a normal day', () => {
  const h = Array.from({ length: 8 }, () => ({ spend: 200, clicks: 140,
    conversions: 9 }));
  const bad = evaluate({ platform: 'google', dailyBudget: 200,
    today: { spend: 205, clicks: 138, conversions: 0 }, history: h });
  assert.ok(bad.some((r) => r.rule === 'TRACKING_BREAK'));
  const ok = evaluate({ platform: 'google', dailyBudget: 200,
    today: { spend: 200, clicks: 140, conversions: 9 }, history: h });
  assert.deepEqual(ok, []);
});

test('craft maps mark the G1 topics as held with their files', () => {
  const co = rd('docs/assessment/craft-map/client-onboarding.md');
  const pl = rd('docs/assessment/craft-map/performance-lead.md');
  assert.ok(co.includes('Filled by G1: `frameworks/setup-google.md`'));
  assert.ok(co.includes('Filled by G1: `checklists/tracking-audit.md`'));
  assert.ok(pl.includes('Filled by G1: `library/g1/alert-rules.md`'));
  assert.ok(pl.includes(
    'Filled by G1: `library/g1/conversion-setup-by-platform.md`'));
  assert.equal((co.match(/Filled by G1/g) || []).length, 9);
  assert.equal((pl.match(/Filled by G1/g) || []).length, 6);
});

// ---- LEDGER 4dm: Higgsfield mastery is scored on four areas ----
// Knowing the tools, knowing why and using them are each out of 10;
// proven mastery follows from them, so it never stands above the least
// of the three. A claim of 10 of 10 needs a score file that shows it.
const AREAS = '(Knowing the tools|Knowing why|Using the tools'
  + '|Proven mastery)';
const AREA = new RegExp(`^- ${AREAS}: ([0-9.]+)`, 'm');
export function masteryProblems(files, claims) {
  const e = [];
  let tens = false;
  for (const [name, text] of Object.entries(files)) {
    const m = Object.fromEntries([...text.matchAll(new RegExp(AREA, 'gm'))]
      .map((x) => [x[1], Number(x[2])]));
    if (Object.keys(m).length < 4) continue;
    const base = [m['Knowing the tools'], m['Knowing why'],
      m['Using the tools']];
    if (Object.values(m).some((v) => v > 10)) e.push(`${name}: above 10`);
    if (m['Proven mastery'] > Math.min(...base)) {
      e.push(`${name}: proven mastery stands above what it rests on`);
    }
    if (base.every((v) => v === 10)) tens = true;
  }
  for (const [name, text] of Object.entries(claims)) {
    if (!tens && /\bmastery\b[^.\n]{0,40}\b(10 of 10|10\/10)/i.test(text)) {
      e.push(`${name}: claims 10 of 10 mastery, no score file shows it`);
    }
  }
  return e;
}
const ROOT0 = path.resolve(import.meta.dirname, '..');
const rd0 = (p) => rd(path.join(ROOT0, p));
const dir = (d, re) => (fs.existsSync(path.join(ROOT0, d))
  ? fs.readdirSync(path.join(ROOT0, d)) : [])
  .filter((f) => re.test(f)).map((f) => [f, rd0(`${d}/${f}`)]);
const scoreFiles = () => Object.fromEntries(
  dir('docs/assessment/higgsfield', /^scores-.*\.md$/));
const claimFiles = () => ({ 'HANDOVER.md': rd0('HANDOVER.md'),
  ...Object.fromEntries(dir('skills/higgsfield', /\.md$/)) });
test('4dm: mastery scores keep their order and no false ten', () => {
  const seen = Object.values(scoreFiles()).filter((t) => AREA.test(t));
  assert.ok(seen.length >= 2, 'at least two files score the four areas');
  assert.deepEqual(masteryProblems(scoreFiles(), claimFiles()), []);
});
test('4dm: proven mastery above its base and a false ten are named', () => {
  const f = scoreFiles();
  const k = 'scores-hs-r2.md';
  f[k] = f[k].replace('Proven mastery: 4.0 of 10', 'Proven mastery: 9.5 of 10');
  const out = masteryProblems(f, { 'x.md': 'Higgsfield mastery is 10/10' });
  assert.ok(out.some((p) => p.includes(`${k}: proven mastery stands`)));
  assert.ok(out.some((p) => p.includes('x.md: claims 10 of 10')));
});

// ---- LEDGER 4dp: the nineteen repositories are read, not run ----
const LINKED = /^- \*\*RP\d\*\*[\s\S]*?(?=\n\n|\n- \*\*RP\d|(?![\s\S]))/gm;
export function repoProblems(brief, files, deps) {
  const e = [];
  const names = [...brief.matchAll(LINKED)].flatMap((m) =>
    m[0].match(/[A-Za-z0-9][A-Za-z0-9-]*\/[A-Za-z0-9_.-]*[A-Za-z0-9]/g));
  if (names.length !== 19) e.push(`the brief names ${names.length} repos`);
  for (const n of names) {
    const text = files[`${n.replace('/', '-')}.md`];
    if (!text) { e.push(`${n}: no study file`); continue; }
    if (!/licen[cs]e/i.test(text)) e.push(`${n}: no licence noted`);
    if (!/^## Verdicts?\b[\s\S]*?\b(adopt|adapt|skip)\b/im.test(text)) {
      e.push(`${n}: no verdict (adopt, adapt or skip)`);
    }
    const repo = n.split('/')[1].toLowerCase();
    if (deps.toLowerCase().includes(repo)) e.push(`${n}: used by our code`);
  }
  return e;
}
const repoFiles = () => Object.fromEntries(
  dir('docs/benchmarks/repos', /\.md$/));
const depsText = () => execFileSync('git', ['ls-files', '-z', '--',
  '.gitmodules', '*package.json', '*requirements*.txt', 'pnpm-lock.yaml'],
{ cwd: ROOT0, encoding: 'utf8' }).split('\0').filter(Boolean)
  .map((f) => rd0(f)).join('\n');
test('4dp: each repository has a study, a licence, a verdict', () => {
  const brief = rd0('docs/briefs/round-12.md');
  assert.deepEqual(repoProblems(brief, repoFiles(), depsText()), []);
});
test('4dp: a missing study, verdict and a dependency are named', () => {
  const brief = rd0('docs/briefs/round-12.md');
  const f = repoFiles();
  delete f['mfahsold-montage-ai.md'];
  const k = 'wuyoscar-GPT-Image2-Skill.md';
  f[k] = f[k].replace(/^## Verdicts?/m, '## Notes');
  const out = repoProblems(brief, f, `${depsText()}\n"openmontage": "1"`);
  assert.ok(out.some((p) => p.includes('mfahsold/montage-ai: no study')));
  assert.ok(out.some((p) => p.includes('wuyoscar/GPT-Image2-Skill: no verd')));
  assert.ok(out.some((p) => p.includes('OpenMontage: used by our code')));
});
