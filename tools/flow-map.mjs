#!/usr/bin/env node
// The flow map (LEDGER 4ln): how work moves from sign-up to payment,
// generated from the code and never drawn by hand.
//   node tools/flow-map.mjs           write docs/flow-map/flow.json
//   node tools/flow-map.mjs --check   fail if the file is stale
// Reads org/, agents/, skills/ and tools/lib/step-loop.mjs only.
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadLifecycle } from './lib/split.mjs';
import { PICTURE_STEPS, PICTURE_APPROVER } from './lib/step-loop.mjs';
import { STEPS, WEBSITE_GUIDE } from './lib/flow-map-spec.mjs';
import { REQS } from './lib/flow-map-reqs.mjs';
import { buildGraph } from './lib/flow-graph.mjs';
import { councilSeats } from './lib/flow-seats.mjs';
import { requirementInfo } from './lib/flow-map-probe.mjs';
import { roleInfo, modelOf, carriesGuide } from './lib/flow-map-roles.mjs';
import { mapProblems, staleProblems } from './lib/flow-map-check.mjs';

const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
export const OUT = 'docs/flow-map/flow.json';
const json = (root, f) => JSON.parse(fs.readFileSync(path.join(root, f),
  'utf8'));

function sources(root) {
  const dirs = ['tools', 'tools/lib'];
  return dirs.flatMap((d) => fs.readdirSync(path.join(root, d))
    .filter((f) => f.endsWith('.mjs') && !f.endsWith('.test.mjs')
      && !f.startsWith('flow-map')).map((f) => `${d}/${f}`)).sort();
}

const text = (root, f) => (fs.existsSync(path.join(root, f))
  ? fs.readFileSync(path.join(root, f), 'utf8') : '');

/** A gate: does its function exist, which code calls it, and which
 * tool (tools/*.mjs) runs that code. */
export function gateInfo(root, g, files) {
  const found = new RegExp(`export (async )?(function|const) ${g.fn}\\b`
    + `|export \\{[^}]*\\b${g.fn}\\b`)
    .test(text(root, g.file));
  const use = new RegExp(`\\b${g.fn}\\b`);
  const calls = new RegExp(`\\b${g.fn}\\(`, 'g');
  const calledBy = files.filter((f) => (f === g.file
    ? (text(root, f).match(calls) ?? []).length > 1
    : use.test(text(root, f))));
  const names = [g.file, ...calledBy].map((f) => path.basename(f));
  const runners = files.filter((f) => !f.startsWith('tools/lib/')
    && names.some((n) => text(root, f).includes(`/${n}'`)
      || f === g.file));
  return { file: g.file, fn: g.fn, found, calledBy, runners };
}

/** The steps tools/visual-flow.mjs will run through the step loop. */
export function loopSteps(root) {
  const m = /const STEPS = \[([^\]]*)\]/.exec(text(root,
    'tools/visual-flow.mjs'));
  const quoted = [...(m?.[1] ?? '').matchAll(/'([^']+)'/g)]
    .map((x) => x[1]);
  return new Set([...quoted, ...(m?.[1].includes('...PICTURE_STEPS')
    ? PICTURE_STEPS : [])]);
}

function artifactInfo(id, arts, life) {
  const a = arts.get(id);
  const l = life[id];
  if (!a || !l) return { id, inCatalogue: false };
  const reviewers = [...new Set([...(a.reviewers ?? []),
    ...(PICTURE_STEPS.includes(id) ? [PICTURE_APPROVER] : [])])];
  return { id, inCatalogue: true, name: a.name, stage: a.stage,
    producer: a.producer, signOff: a.signOff, reviewers,
    needs: l.needs.map((n) => `${n.artifact} (${n.status})`),
    needsRecords: l.needsRecords ?? [],
    clientApproval: l.clientApproval, release: l.release === true };
}

/** The roles of a step: producers, sign-offs and reviewers of its
 * artifacts, and the agents its code names; each with the model its
 * agent file gives. */
function agentsOf(root, spec, artifacts) {
  const roles = [...new Set([...artifacts.flatMap((a) => [a.producer,
    a.signOff, ...(a.reviewers ?? [])]), ...(spec.agents ?? [])]
    .filter(Boolean))].sort();
  return roles.map((role) => ({ role,
    model: modelOf(root, role) }));
}

/** What a step hands on: for each artifact, the later steps whose
 * artifacts the lifecycle says need it. */
function passesOf(spec, artifacts, specs, ctx) {
  const later = specs.slice(specs.indexOf(spec) + 1);
  return artifacts.filter((a) => a.inCatalogue).map((a) => ({
    artifact: a.id, to: later.filter((n) => n.artifacts.some((id) =>
      (ctx.life[id]?.needs ?? []).some((x) => x.artifact === a.id)))
      .map((n) => n.id) }));
}

function stepInfo(root, spec, i, ctx) {
  const artifacts = spec.artifacts.map((id) =>
    artifactInfo(id, ctx.arts, ctx.life));
  const requirements = (REQS[spec.id] ?? []).map((r) =>
    requirementInfo(root, r, ctx.life, ctx.arts, ctx.extra));
  const proven = requirements.filter((r) => r.proven).length;
  const agents = agentsOf(root, spec, artifacts);
  return { order: i + 1, id: spec.id, title: spec.title,
    inCode: requirements.length > 0 && proven === requirements.length,
    status: proven === 0 ? 'gap' : proven === requirements.length
      ? 'proven' : 'partial',
    actors: spec.actors ?? [], requirements, agents,
    artifacts, passes: passesOf(spec, artifacts, ctx.specs, ctx),
    records: [...new Set(artifacts.flatMap((a) => a.needsRecords ?? []))],
    roles: agents.map((a) => a.role), clientSees: spec.clientSees,
    inStepLoop: spec.artifacts.length > 0 && spec.artifacts.every((id) =>
      ctx.loop.has(id)),
    gates: spec.gates.map((g) => gateInfo(root, g, ctx.files)) };
}

/** Gaps: requirements of 4lm, 4lo and 4lu with no code (or none that
 * the probes find), and gates no tool runs. */
export function gapsOf(steps) {
  const gaps = [];
  for (const s of steps) {
    for (const r of s.requirements.filter((x) => !x.proven)) {
      gaps.push({ step: s.id, requirement: r.id, ledger: r.ledger,
        gap: r.gap });
    }
    if (s.artifacts.length > 0 && !s.inStepLoop
      && s.requirements.some((r) => r.proven)) {
      gaps.push({ step: s.id, gap: 'tools/visual-flow.mjs does not run ' +
        'this step through the step loop; only static checks apply' });
    }
    for (const g of s.gates.filter((x) => x.found
      && x.runners.length === 0)) {
      gaps.push({ step: s.id, gap: `${g.fn} is run by no tool` });
    }
  }
  return gaps;
}

/** Packs a role loads that validate-pack cannot check. */
export function packGaps(packs) {
  return Object.values(packs).filter((p) => p.validation ===
    'not-in-packs-json').map((p) => ({ pack: p.id, gap: 'a role loads ' +
    `${p.path}, which org/packs.json does not list: not validated` }));
}

/** Roles on the path that do not carry the shared website pack (4lp). */
export function guideGaps(roles) {
  return Object.entries(roles).filter(([, r]) => !r.websiteGuide)
    .map(([role]) => ({ role, gap: `${role} does not carry the shared ` +
      `${WEBSITE_GUIDE} pack (4lp): it is not listed or not built` }));
}

/** The whole map, as the code gives it now. */
export function buildFlowMap(root = HERE) {
  const org = json(root, 'org/org.json');
  const ctx = { arts: new Map(json(root, 'org/artifacts.json').artifacts
    .map((a) => [a.id, a])), life: loadLifecycle(root, org).data.artifacts,
  files: sources(root), loop: loopSteps(root), specs: STEPS };
  // roles on the path first, so the shared pack can be probed (4lp)
  const first = STEPS.map((s, i) => stepInfo(root, s, i, ctx));
  ctx.extra = { guideMissing: [...new Set(first.flatMap((s) => s.roles))]
    .filter((r) => !carriesGuide(root, r)).sort() };
  const steps = STEPS.map((s, i) => stepInfo(root, s, i, ctx));
  const cache = { packs: {} };
  const roles = {};
  for (const r of [...new Set(steps.flatMap((s) => s.roles))].sort()) {
    roles[r] = roleInfo(root, r, cache);
  }
  return { flow: 'website', source: 'LEDGER 4lm, 4lo, 4lu, 4ln',
    note: 'text over 48 characters is a list of lines',
    steps, graph: buildGraph(root, { steps, life: ctx.life,
      arts: ctx.arts, extra: ctx.extra,
      seats: councilSeats(root) }), roles, packs: sorted(cache.packs),
    gaps: [...gapsOf(steps), ...packGaps(cache.packs),
      ...guideGaps(roles)] };
}

const sorted = (o) => Object.fromEntries(Object.entries(o)
  .sort(([a], [b]) => a.localeCompare(b)));

/** Strings over 48 characters become lists of lines (80 at most). */
function wrap(v) {
  if (Array.isArray(v)) return v.map(wrap);
  if (v && typeof v === 'object') {
    return Object.fromEntries(Object.entries(v).map(([k, x]) =>
      [k, wrap(x)]));
  }
  if (typeof v !== 'string' || v.length <= 48) return v;
  const lines = [];
  const words = v.split(/\s+/).flatMap((w) => (w.length <= 40 ? [w]
    : w.match(/[^/]+\/?/g)));
  for (const w of words) {
    const cur = lines.at(-1);
    if (cur !== undefined && cur.length + w.length + 1 <= 48
      && !(cur.endsWith('/') && w.length > 40)) {
      lines[lines.length - 1] = cur.endsWith('/') ? `${cur}${w}`
        : `${cur} ${w}`;
    } else lines.push(w);
  }
  return lines;
}

export const render = (m) => `${JSON.stringify(wrap(m), null, 2)}\n`;

/** Every problem of the map now and of the file on disk. */
export function flowMapProblems(root = HERE, f = path.join(root, OUT)) {
  const map = buildFlowMap(root);
  const disk = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
  return [...staleProblems(render(map), disk), ...mapProblems(map)];
}

function main(argv) {
  if (argv.includes('--check')) {
    const bad = flowMapProblems();
    for (const b of bad) console.log(`PROBLEM ${b}`);
    if (bad.length === 0) console.log('flow map is current');
    return bad.length === 0 ? 0 : 1;
  }
  const file = path.join(HERE, OUT);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, render(buildFlowMap()));
  console.log(`wrote ${OUT}`);
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1])
  === fileURLToPath(import.meta.url)) process.exitCode = main(
  process.argv.slice(2));
