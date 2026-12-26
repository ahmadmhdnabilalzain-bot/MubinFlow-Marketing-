// The deletion list: the unused files the rulings let go. A package's
// source goes only with a proof that nothing loads it (LEDGER 5dr).
import path from 'node:path';
import { edgesOf, isTest } from './edges.mjs';
import { writes } from './ruled.mjs';

const NOTICE = /(^|\/)[^/]*(LICEN[CS]E|NOTICE|VENDOR|COPYING|THIRD.?PARTY)/i;
const CODE = /\.(ts|tsx|mts|mjs|cjs|jsx?)$/;
const PACKAGE = /^packages\/[^/]+\//;
const CHECK = /(^|\/)(fixtures?|testkit|test-kit)[./-]/;

const goes = (p, rules) => !rules.stays.some((d) => p.startsWith(d))
  && (rules.gone?.has(p) || (!NOTICE.test(p)
    && rules.goes.some((d) => p.startsWith(d))
    && (!PACKAGE.test(p) || isTest(p) || p in rules.proven)));
const about = (repo, edges, list, p) => {
  const own = p.replace(/\.(test|spec)(?=\.\w+$)/, '');
  if (own !== p && list.has(own)) return true;
  return edges(p).out.some((e) => e.code && list.has(e.to));
};

/** What a short template such as "p*" may name: never listed. */
function vaguely(repo, edges, list) {
  for (const p of repo.paths.filter((x) => CODE.test(x) && !list.has(x))) {
    for (const e of edges(p).out) if (e.vague) list.delete(e.to);
  }
}

/** A script naming a file beside it, to run or bundle it. */
const beside = (repo, rules, from, list) => {
  const dir = path.posix.dirname(from);
  for (const p of rules.gone ?? []) {
    if (list.has(p) && path.posix.dirname(p) === dir
      && writes(repo.read(from), path.posix.basename(p))) list.delete(p);
  }
};

const WRITERS = /\.(ts|tsx|mts|mjs|cjs|jsx?|html|py|sh)$/;
const SEG = '[\\w@.\\-\\[\\]()]+';
const PATHS = new RegExp(`${SEG}(?:/${SEG})+`, 'g');

/** Every path with a folder that a file's text writes in full. */
const written = (text) => text.match(PATHS)?.map((m) =>
  m.replace(/^[./()]+|[./()]+$/g, '')) ?? [];

/** Code a script builds a path to, whatever the map is told of it. */
const loaded = (repo, from, list) => {
  for (const e of edgesOf(repo, from).out) {
    if (e.built && !e.loose && CODE.test(e.to)) list.delete(e.to);
  }
};

/** What any staying file imports, or names in full, stays. */
function protect(repo, edges, list, rules) {
  for (const p of repo.paths.filter((x) => !list.has(x))) {
    const found = edges(p);
    for (const e of found.out) {
      if (e.code || (e.built && !e.loose)) list.delete(e.to);
    }
    for (const e of found.passes ?? []) list.delete(e.to);
    if (CODE.test(p)) {
      beside(repo, rules, p, list);
      loaded(repo, p, list);
    }
    if (WRITERS.test(p)) {
      for (const name of written(repo.read(p))) list.delete(name);
    }
  }
}

export function deletionList(repo, edges, unused, rules) {
  const list = new Set(unused.filter((p) => goes(p, rules)));
  vaguely(repo, edges, list);
  for (let size = -1; size !== list.size;) {
    size = list.size;
    for (const p of list) {
      if ((isTest(p) || CHECK.test(p)) && !about(repo, edges, list, p)) {
        list.delete(p);
      }
    }
    protect(repo, edges, list, rules);
  }
  return list;
}
