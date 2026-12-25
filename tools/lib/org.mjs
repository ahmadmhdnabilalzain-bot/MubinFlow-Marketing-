// Cross-checks of org/org.json, org/artifacts.json and org/packs.json.
import fs from 'node:fs';
import path from 'node:path';
import { KEBAB } from './util.mjs';
import { packsOf } from './held-packs.mjs';

// approval.when value -> key in org.json "rules".
export const WHEN_TO_RULE = { major: 'majorStrategy' };
export const RESERVED = /^(agent|environment|memory_store|deployment)/;

const list = (v) => (Array.isArray(v) ? v : []);

function refCheck(label, id, ids) {
  return ids.has(id) ? [] : [`${label}: "${id}" is not an agent id`];
}

function artifactRefs(a, ids) {
  const at = `artifact ${a.id}`;
  const out = refCheck(`${at} producer`, a.producer, ids);
  if (a.signOff !== null && a.signOff !== undefined) {
    out.push(...refCheck(`${at} signOff`, a.signOff, ids));
  }
  if (a.approval) {
    out.push(...refCheck(`${at} approval.by`, a.approval.by, ids));
  }
  // org/artifacts.json writes "all" as the string or as ["all"].
  const cons = a.consumers === 'all' ? [] : list(a.consumers);
  for (const c of cons.filter((x) => x !== 'all')) {
    out.push(...refCheck(`${at} consumers`, c, ids));
  }
  for (const r of list(a.reviewers)) {
    out.push(...refCheck(`${at} reviewers`, r, ids));
  }
  return out;
}

function artifactShape(a, seen, org) {
  const at = `artifact ${a.id}`;
  const stages = new Set(
    [...org.stages, ...org.supportStages].map((s) => s.id));
  const out = [];
  if (seen.has(a.id)) out.push(`${at}: duplicate id`);
  if (!KEBAB.test(a.id)) out.push(`${at}: id is not kebab-case`);
  if (!stages.has(a.stage)) out.push(`${at}: unknown stage "${a.stage}"`);
  const when = a.approval?.when;
  if (when && !Object.hasOwn(org.rules, WHEN_TO_RULE[when] ?? when)) {
    out.push(`${at}: approval.when "${when}" is not a rule in org.json`);
  }
  return out;
}

export function checkArtifacts(arts, org) {
  const ids = new Set(org.agents.map((a) => a.id));
  const seen = new Set();
  const out = [];
  for (const a of arts) {
    out.push(...artifactShape(a, seen, org));
    out.push(...artifactRefs(a, ids));
    seen.add(a.id);
  }
  return out;
}

export function checkTemplates(arts, org, packs) {
  const out = [];
  for (const ag of org.agents) {
    const made = arts.filter((a) => a.producer === ag.id).map((a) => a.id);
    const have = packsOf(packs, ag.id)
      .flatMap((p) => list(packs[p]?.templates));
    for (const t of made.filter((x) => !have.includes(x))) {
      out.push(`packs ${ag.id}: template ${t} is missing`);
    }
    for (const t of have.filter((x) => !made.includes(x))) {
      out.push(`packs ${ag.id}: template ${t} is not produced by it`);
    }
  }
  return out;
}

export function checkReporting(org) {
  const by = new Map(org.agents.map((a) => [a.id, a]));
  const out = [];
  for (const a of org.agents) {
    if (a.reportsTo && !by.has(a.reportsTo)) {
      out.push(`agent ${a.id}: reportsTo "${a.reportsTo}" is not an agent`);
    } else if (a.reportsTo && !by.get(a.reportsTo).manages.includes(a.id)) {
      out.push(`agent ${a.id}: ${a.reportsTo} does not manage it`);
    }
    for (const m of a.manages) {
      if (!by.has(m)) out.push(`agent ${a.id}: manages "${m}", not an agent`);
      else if (by.get(m).reportsTo !== a.id) {
        out.push(`agent ${a.id}: manages ${m}, which reports elsewhere`);
      }
    }
  }
  return out;
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const abs = path.join(dir, e.name);
    return [abs, ...(e.isDirectory() ? walk(abs) : [])];
  });
}

export function checkSkillNames(root) {
  const dir = path.join(root, 'skills');
  if (!fs.existsSync(dir)) return [];
  return walk(dir)
    .filter((p) => RESERVED.test(path.basename(p)))
    .map((p) => `${path.relative(root, p)}: reserved name prefix`);
}
