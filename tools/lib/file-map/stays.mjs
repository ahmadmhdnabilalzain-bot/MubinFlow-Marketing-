// The deletion list: the unused files the rulings let go. A package's
// source goes only with a proof that nothing loads it (LEDGER 5dr).
import { isTest } from './edges.mjs';

const NOTICE = /(^|\/)[^/]*(LICEN[CS]E|NOTICE|VENDOR|COPYING|THIRD.?PARTY)/i;
const CODE = /\.(ts|tsx|mts|mjs|cjs|jsx?)$/;
const PACKAGE = /^packages\/[^/]+\//;
const CHECK = /(^|\/)(fixtures?|testkit|test-kit)[./-]/;

const goes = (p, rules) => !NOTICE.test(p)
  && !rules.stays.some((d) => p.startsWith(d))
  && rules.goes.some((d) => p.startsWith(d))
  && (!PACKAGE.test(p) || isTest(p) || p in rules.proven);

/** A test or fixture goes only with the code it is about. */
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
    for (const p of unused.filter((x) => !list.has(x))) {
      const found = edges(p);
      for (const e of found.out) if (e.code) list.delete(e.to);
      for (const e of found.passes ?? []) list.delete(e.to);
    }
  }
  return list;
}
