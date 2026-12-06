// Checks of org/release-policy.json against the org files and the repo.
import fs from 'node:fs';
import path from 'node:path';
import { KEBAB } from './util.mjs';

export const KINDS = ['public', 'paid', 'sent-to-people', 'live-change',
  'sent-to-client', 'shown-to-client', 'internal', 'protective'];
// Kinds that reach the public, spend, or send to people: never alone.
export const OUTWARD = KINDS.filter((k) => !['internal', 'protective',
  'shown-to-client'].includes(k));
export const PERSONS = ['client', 'operator'];
// A never item may also be done by no-one: the product never does it.
export const NEVER_PERSONS = [...PERSONS, 'no-one'];
// What a record of a release on the public or paid side must state: where
// it applies (platform words) and what it covers (item words).
export const PLATFORM_WORDS = ['platforms'];
export const ITEM_WORDS = ['slots', 'campaigns', 'reply classes'];
const SCOPED = ['public', 'paid'];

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

function personProblems(c) {
  const at = `class ${c.id}`;
  const cells = [c.level0, c.level1, c.level2];
  const alone = cells.every((v) => v === 'alone');
  const out = [];
  if (typeof c.inProduct !== 'boolean') {
    out.push(`${at}: inProduct is missing or not true or false`);
  }
  if (c.person !== null && !PERSONS.includes(c.person)) {
    out.push(`${at}: person "${c.person}" is not client, operator or null`);
  } else if (alone && c.person !== null) {
    out.push(`${at}: all cells are alone but person is "${c.person}"`);
  } else if (!alone && c.person === null) {
    out.push(`${at}: a cell asks a person but person is null`);
  }
  if (c.kind === 'shown-to-client') {
    if (!alone) out.push(`${at}: shown-to-client is not alone at every level`);
    if (c.standing !== null) {
      out.push(`${at}: shown-to-client names a standing release`);
    }
  }
  return out;
}

function standingNameProblems(c, standing) {
  const s = standing.get(c.standing);
  const at = `class ${c.id}`;
  if (!s) return [];
  const out = [];
  if (!['level0', 'level1', 'level2'].some((k) => c[k] === 'standing')) {
    out.push(`${at}: names a standing release but no cell is standing`);
  }
  if (c.inProduct === true && s.inProduct !== true) {
    out.push(`${at}: in product but standing release "${s.id}" is not`);
  }
  return out;
}

function classProblems(c, agents, standing, root) {
  const at = `class ${c.id}`;
  const out = [...levelProblems(c, standing), ...personProblems(c),
    ...standingNameProblems(c, standing)];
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
  if (typeof s.inProduct !== 'boolean') {
    out.push(`${at}: inProduct is missing or not true or false`);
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

function neverProblems(n, root) {
  const out = fromProblems(`never ${n.id}`, n.from, root);
  if (!NEVER_PERSONS.includes(n.person)) {
    out.push(`never ${n.id}: person "${n.person}" is not client, operator `
      + 'or no-one');
  }
  return out;
}

// A release named by a public or paid class in the product says where
// and what it covers.
function scopeProblems(sr, classes) {
  const named = new Set(classes.filter((c) => c.inProduct === true
    && SCOPED.includes(c.kind) && c.standing).map((c) => c.standing));
  const out = [];
  for (const s of sr.filter((x) => named.has(x.id))) {
    const words = list(s.mustState);
    const at = `standing release ${s.id}`;
    if (!PLATFORM_WORDS.some((w) => words.includes(w))) {
      out.push(`${at}: named by a public or paid class but states no `
        + `platform (${PLATFORM_WORDS.join(', ')})`);
    }
    if (!ITEM_WORDS.some((w) => words.includes(w))) {
      out.push(`${at}: named by a public or paid class but states no `
        + `item (${ITEM_WORDS.join(', ')})`);
    }
  }
  return out;
}

// A standing release that is in the product must be used by a class.
function unusedProblems(sr, classes) {
  const used = new Set(classes.map((c) => c.standing));
  return sr.filter((s) => s.inProduct === true && !used.has(s.id))
    .map((s) => `standing release ${s.id}: in product but no class names it`);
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
  for (const n of never) out.push(...neverProblems(n, root));
  out.push(...unusedProblems(sr, classes), ...scopeProblems(sr, classes));
  return out;
}
