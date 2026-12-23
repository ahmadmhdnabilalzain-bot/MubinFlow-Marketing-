// LEDGER 4mx, unit U04: ledger rules 4aq, 4bb, 4bd, 4bj and 4bk.
// Each rule has a check below that fails when the rule is broken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const ROOT = new URL('../', import.meta.url);
const read = (f) => fs.readFileSync(new URL(f, ROOT), 'utf8');
// HANDOVER.md plus its archive (4up moved older sections out).
const readHand = () => read('HANDOVER.md') + '\n'
  + read('docs/history/handover-archive.md');
const tracked = () => execFileSync('git', ['ls-files', '-z'],
  { cwd: ROOT, maxBuffer: 1 << 26 }).toString().split('\0')
  .filter(Boolean);

// ---- 4aq: no outside workflow tool inside the product ----
// The engine is the workflow; a second tool deciding what runs next
// would split the rules (LEDGER 4aq). Names are matched as a prefix of
// a package name, a pip name or a container image.
const NAMES = ['n8n', 'n8nio', 'zapier', 'integromat', 'make-com',
  'activepieces', 'node-red', 'windmill', 'pipedream', 'temporalio',
  'temporal', 'inngest', 'trigger.dev', 'langchain/langgraph',
  'langgraph', 'camunda', 'zeebe', 'apache-airflow', 'prefect',
  'dagster', 'kestra'];
export const WORKFLOW_TOOLS = new RegExp(`^@?(${NAMES.join('|')
  .replace(/\./g, '\\.')})([/.@-]|$)`, 'i');
const DEP_KEYS = ['dependencies', 'devDependencies', 'peerDependencies',
  'optionalDependencies'];

export function workflowToolsIn(manifests) {
  const out = [];
  for (const [file, pkg] of manifests) {
    for (const k of DEP_KEYS) {
      for (const name of Object.keys(pkg[k] ?? {})) {
        if (WORKFLOW_TOOLS.test(name)) out.push(`${file}: ${name}`);
      }
    }
  }
  return out;
}

export function workflowToolsInLines(file, text) {
  const out = [];
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const token = line.replace(/^(image:|FROM|-)\s*/i, '')
      .replace(/^['"]|['"]$/g, '').split(/[=<>~!\s;:]/)[0];
    const base = token.split('/').pop();
    if (WORKFLOW_TOOLS.test(token) || WORKFLOW_TOOLS.test(base)) {
      out.push(`${file}: ${token}`);
    }
  }
  return out;
}

test('4aq: no manifest depends on a workflow tool', () => {
  const files = tracked().filter((f) => /(^|\/)package\.json$/.test(f)
    && !f.startsWith('lab/'));
  const found = workflowToolsIn(files.map((f) => [f,
    JSON.parse(read(f))]));
  assert.deepEqual(found, []);
});

test('4aq: no pip file or image names a workflow tool', () => {
  const files = tracked().filter((f) => /requirements.*\.txt$/.test(f)
    || /(^|\/)(Dockerfile|compose\.ya?ml|docker-compose\.ya?ml)$/.test(f));
  assert.ok(files.length > 0, 'the scan found no files to read');
  const found = files.flatMap((f) => workflowToolsInLines(f, read(f)));
  assert.deepEqual(found, []);
});

test('4aq: the scan catches n8n, a scoped tool and a pip name', () => {
  const m = (deps) => [['apps/x/package.json', { dependencies: deps }]];
  assert.equal(workflowToolsIn(m({ n8n: '1.0.0' })).length, 1);
  assert.equal(workflowToolsIn(m({ '@n8n/nodes': '1' })).length, 1);
  assert.equal(workflowToolsIn(m({ '@temporalio/client': '1' })).length, 1);
  assert.equal(workflowToolsIn(m({ zod: '4', tsx: '4' })).length, 0);
  assert.equal(workflowToolsInLines('r.txt', 'apache-airflow==2\n').length,
    1);
  assert.equal(workflowToolsInLines('c.yml', '  image: n8nio/n8n:1\n')
    .length, 1);
  assert.equal(workflowToolsInLines('r.txt', 'numpy==2\n# n8n\n').length,
    0);
});

// ---- 4bb: the repository is set up properly ----
// A quick check runs on every pull request; the lead merges once it
// passes (LEDGER 4bb). The check must also hold no secret (3c, 4ag).
/** A script runs when a step runs it, or every part it is made of. The
 * tools tests may run as the legs of tools/test-leg.mjs. */
function covered(name, ran, scripts) {
  if (ran.includes(`npm run ${name}`)) return true;
  if (name === 'test:tools') {
    return ran.some((r) => r.startsWith('node tools/test-leg.mjs '));
  }
  const parts = (scripts[name] ?? '').split(' && ');
  return parts.every((p) => /^npm (run \S+|test)$/.test(p)
    && covered(p === 'npm test' ? 'test' : p.slice(8), ran, scripts));
}

export function ciProblems(yml, scripts) {
  const out = [];
  const on = /^on:\s*\n((?:[ ]{2}.*\n?)*)/m.exec(yml)?.[1] ?? '';
  const pr = /^ {2}pull_request:[ ]*(.*)\n((?: {4,}.*\n)*)/m.exec(on);
  if (!pr) out.push('no pull_request trigger');
  else if (/branches|paths|types/.test(pr[1] + pr[2])) {
    out.push('pull_request is filtered, so not every pull request runs');
  }
  if (/^\s*if:.*(draft|skip)/mi.test(yml)) out.push('a job can be skipped');
  if (!/permissions:\s*\n\s+contents: read/.test(yml)) {
    out.push('permissions are not read-only');
  }
  // the commands a step runs, whether written there or in a matrix
  const ran = [...yml.matchAll(/^\s*(?:- )?(?:run|command): (.+)$/gm)]
    .flatMap((m) => m[1].split(' && '));
  for (const run of ['pnpm install --frozen-lockfile', 'npm run check:a',
    'npm run check:b', 'npm run gen:check', 'npm run typecheck',
    'npm run test:core']) {
    const name = /^npm run (\S+)/.exec(run)?.[1];
    // the set-up lives in the composite action when the jobs share it
    const there = name ? covered(name, ran, scripts) : yml.includes(run)
      || yml.includes('uses: ./.github/actions/checks-setup');
    if (!there) out.push(`CI does not run ${run}`);
    if (name && !(name in scripts)) out.push(`script ${name} is gone`);
  }
  return out;
}

const GOOD_YML = `name: check
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  quick:
    steps:
      - run: pnpm install --frozen-lockfile
      - run: npm run check:a
      - run: npm run check:b
      - run: npm run gen:check
      - run: npm run typecheck
      - run: npm run test:core
`;

test('4bb: the real workflow runs on every pull request', () => {
  const scripts = JSON.parse(read('package.json')).scripts;
  assert.deepEqual(ciProblems(read('.github/workflows/check.yml'),
    scripts), []);
});

test('4bb: the checker flags a filtered or thinned workflow', () => {
  const scripts = JSON.parse(read('package.json')).scripts;
  const has = (yml, needle) => assert.ok(ciProblems(yml, scripts)
    .some((p) => p.includes(needle)), needle);
  assert.deepEqual(ciProblems(GOOD_YML, scripts), []);
  has(GOOD_YML.replace('  pull_request:\n', ''), 'no pull_request');
  has(GOOD_YML.replace('pull_request:', 'pull_request:\n    branches: [x]'),
    'filtered');
  has(GOOD_YML.replace('      - run: npm run check:b\n', ''),
    'does not run npm run check:b');
  has(GOOD_YML.replace('contents: read', 'contents: write'), 'read-only');
  has(GOOD_YML.replace('    steps:',
    '    if: github.event.draft\n    steps:'), 'skipped');
  assert.ok(ciProblems(GOOD_YML, {}).some((p) => p.includes('is gone')));
});

// The 'no secrets in any pushed file' half is held by
// tools/secret-scan.test.mjs (LEDGER 4dl). The 'no client names' half
// needs a list of the names, which a public repository cannot hold.

// ---- 4bd, 4bj, 4bk: six phases, a proof at each, the example client,
// the build runs on, and what a key would prove is listed as waiting.
// docs/plan/phases.md is the plan; HANDOVER.md says where it stands.
export function phasesOf(md) {
  const parts = md.split(/^## (Phase [1-6])\b.*$/m);
  const out = {};
  for (let i = 1; i < parts.length; i += 2) out[parts[i]] = parts[i + 1];
  return out;
}

// The holes of 2026-12-17 (Phase 6 proof, Phase 2 and 5 needs) are
// closed; a phase may no longer be listed here.
export const KNOWN_NO_PROOF = [];
export const KNOWN_NO_NEEDS = [];

export function phaseProblems(md, handover) {
  const out = [];
  const ph = phasesOf(md);
  const names = ['Phase 1', 'Phase 2', 'Phase 3', 'Phase 4', 'Phase 5',
    'Phase 6'];
  for (const n of names) {
    if (!ph[n]) { out.push(`${n} is missing from the plan`); continue; }
    const proof = /\*\*Proof\.\*\*([^]*?)(?=\n\n\*\*|\n## |$)/.exec(ph[n]);
    const needs = /\*\*Needs from the owner\.\*\*/.test(ph[n]);
    if (!proof && !KNOWN_NO_PROOF.includes(n)) out.push(`${n}: no Proof`);
    if (proof && KNOWN_NO_PROOF.includes(n)) {
      out.push(`${n}: has a Proof now; drop it from KNOWN_NO_PROOF`);
    }
    if (proof && !/owner's\s+company/.test(proof[1])) {
      out.push(`${n}: the proof is not on the example client`);
    }
    if (!needs && !KNOWN_NO_NEEDS.includes(n)) out.push(`${n}: no Needs`);
    if (needs && KNOWN_NO_NEEDS.includes(n)) {
      out.push(`${n}: has Needs now; drop it from KNOWN_NO_NEEDS`);
    }
  }
  if (!/No phase is accepted|Phase [1-6] (is|was) (accepted|confirmed)/
    .test(handover)) out.push('HANDOVER.md does not say which phases are '
    + 'accepted');
  return out;
}

test('4bd: every phase has a proof on the example client', () => {
  assert.deepEqual(phaseProblems(read('docs/plan/phases.md'),
    readHand()), []);
});

test('4bd, 4bj, 4bk: the phase check fails when the plan is cut', () => {
  const md = read('docs/plan/phases.md');
  const hand = readHand();
  const has = (m, h, needle) => assert.ok(phaseProblems(m, h)
    .some((p) => p.includes(needle)), needle);
  has(md.replace(/^## Phase 3\b/m, '## Part 3'), hand,
    'Phase 3 is missing');
  has(md.replace('**Proof.** Ten pictures', '**Result.** Ten pictures'),
    hand, 'Phase 3: no Proof');
  has(md.replace('One film of 20 to 30 seconds for the owner\'s company',
    'One film of 20 to 30 seconds for a stranger'), hand, 'Phase 4: the');
  has(md.replace('**Needs from the owner.** A Higgsfield key',
    '**Wants.** A Higgsfield key'), hand, 'Phase 3: no Needs');
  has(md.replace('**Proof.** The owner\'s company moved onto',
    '**Result.** The owner\'s company moved onto'), hand,
  'Phase 6: no Proof');
  has(md.replace('**Needs from the owner.** The model provider\'s key,',
    '**Wants.** The model provider\'s key,'), hand, 'Phase 2: no Needs');
  has(md, '', 'does not say which phases are accepted');
});

test('4bj: every phase proof names the owner\'s company, none a name',
  () => {
    const ph = phasesOf(read('docs/plan/phases.md'));
    for (const n of Object.keys(ph)) {
      assert.match(ph[n], /\*\*Proof\.\*\*[^]*?owner's\s+company/, n);
    }
    assert.equal(Object.keys(ph).length, 6);
  });

test('4bk: every phase lists what waits on a key, and builds on', () => {
  const ph = phasesOf(read('docs/plan/phases.md'));
  for (const [n, body] of Object.entries(ph)) {
    assert.match(body, /\*\*Needs from the owner\.\*\*/, n);
  }
  const bad = phaseProblems(read('docs/plan/phases.md').replace(
    /\*\*Needs from the owner\.\*\*/g, '**Wants.**'), readHand());
  assert.equal(bad.filter((p) => p.endsWith('no Needs')).length, 6);
});
