// Checks of org/release-policy.json against the org files and the repo.
import fs from 'node:fs';
import path from 'node:path';
import { KEBAB } from './util.mjs';

export const KINDS = ['public', 'paid', 'sent-to-people', 'live-change',
  'sent-to-client', 'internal', 'protective'];
export const OUTWARD = KINDS.filter((k) => k !== 'internal'
  && k !== 'protective');
const LEVELS = {
  level0: ['alone', 'person'],
  level1: ['alone', 'standing', 'person'],
  level2: ['alone', 'standing', 'person'],
};

const list = (v) => (Array.isArray(v) ? v : []);

function idProblems(label, items) {
  const seen = new Set();
  const out = [];
  for (const x of items) {
    if (seen.has(x.id)) out.push(`${label} ${x.id}: duplicate id`);
    if (!KEBAB.test(x.id ?? '')) out.push(`${label} ${x.id}: not kebab-case`);
    seen.add(x.id);
  }
  return out;
}

function fromProblems(at, from, root) {
  if (list(from).length === 0) return [`${at}: no from`];
  return from.filter((f) => !fs.existsSync(path.join(root, f)))
    .map((f) => `${at}: from "${f}" does not exist`);
}

function levelProblems(c, standing) {
  const at = `class ${c.id}`;
  const out = [];
  for (const [key, allowed] of Object.entries(LEVELS)) {
    const v = c[key];
    const lvl = Number(key.slice(-1));
    if (!allowed.includes(v)) {
      out.push(`${at}: ${key} "${v}" is not allowed`);
    } else if (c.kind === 'protective' && v !== 'alone') {
      out.push(`${at}: protective is ${key} "${v}", not "alone"`);
    } else if (OUTWARD.includes(c.kind) && v === 'alone') {
      out.push(`${at}: ${c.kind} is ${key} "alone"`);
    } else if (v === 'standing') {
      const s = standing.get(c.standing);
      if (!s) out.push(`${at}: ${key} needs a standing release`);
      else if (s.fromLevel > lvl) {
        out.push(`${at}: standing release "${s.id}" starts at level `
          + `${s.fromLevel}`);
      }
    }
  }
  return out;
}

function classProblems(c, agents, standing, root) {
  const at = `class ${c.id}`;
  const out = levelProblems(c, standing);
  if (c.owner !== 'all' && !agents.has(c.owner)) {
    out.push(`${at}: owner "${c.owner}" is not an agent`);
  }
  if (!KINDS.includes(c.kind)) {
    out.push(`${at}: kind "${c.kind}" is not allowed`);
  }
  if (c.standing !== null && !standing.has(c.standing)) {
    out.push(`${at}: standing "${c.standing}" is not a standing release`);
  }
  return [...out, ...fromProblems(at, c.from, root)];
}

function standingProblems(s, agents, arts) {
  const at = `standing release ${s.id}`;
  const out = [];
  if (!agents.has(s.owner)) {
    out.push(`${at}: owner "${s.owner}" is not an agent`);
  }
  if (s.basedOn !== null && !arts.has(s.basedOn)) {
    out.push(`${at}: basedOn "${s.basedOn}" is not an artifact`);
  }
  if (![1, 2].includes(s.fromLevel)) {
    out.push(`${at}: fromLevel ${s.fromLevel} is not 1 or 2`);
  }
  if (list(s.mustState).length === 0) {
    out.push(`${at}: mustState is empty`);
  }
  for (const k of ['owner', 'end date']) {
    if (!list(s.mustState).includes(k)) {
      out.push(`${at}: mustState lacks "${k}"`);
    }
  }
  return out;
}

export function checkRelease(rp, agents, arts, root) {
  const classes = list(rp.classes);
  const sr = list(rp.standingReleases);
  const never = list(rp.never);
  const standing = new Map(sr.map((s) => [s.id, s]));
  const out = [
    ...idProblems('class', classes),
    ...idProblems('standing release', sr),
    ...idProblems('never', never),
  ];
  if (![0, 1, 2].includes(rp.default)) {
    out.push('default level is not 0, 1 or 2');
  }
  for (const c of classes) {
    out.push(...classProblems(c, agents, standing, root));
  }
  for (const s of sr) out.push(...standingProblems(s, agents, arts));
  for (const n of never) {
    out.push(...fromProblems(`never ${n.id}`, n.from, root));
  }
  return out;
}
