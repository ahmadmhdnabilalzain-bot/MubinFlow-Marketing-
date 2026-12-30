// What leaves with the listed files: their tests, their helpers, and a
// package whose code has all gone.
import { JS, TEST, CODE } from '../unused/tree.mjs';
import { testish } from './refs.mjs';

const HIST = /^(lab|jobs|skills|clean-pool|internal|docs|spend)\//;
const CONFIG = /(^|\/)([\w-]+\.config\.[mc]?[jt]s|package\.json)$/;

// a test is about what it imports from its own package or from tools
function aboutOf(f, to) {
  const subject = to.filter((t) => !testish(t));
  const home = f.startsWith('packages/')
    ? `${f.split('/').slice(0, 2).join('/')}/` : 'tools/';
  const own = subject.filter((t) => t.startsWith(home));
  return { about: own.length ? own : subject, helpers: to.filter(testish) };
}

export function leavingTests(refs, gone, stays) {
  const files = refs.tree.files.filter((f) => JS.test(f) && !HIST.test(f));
  const map = new Map(files.map((f) => [f, refs.imports(f)]));
  const users = new Map();
  for (const [f, to] of map) {
    for (const t of to) users.set(t, [...users.get(t) ?? [], f]);
  }
  for (let more = true; more;) {
    more = false;
    for (const [f, to] of map) {
      if (gone.has(f) || !testish(f) || stays.has(f)) continue;
      const { about, helpers } = aboutOf(f, to);
      const dead = about.length ? about.every((t) => gone.has(t))
        : helpers.some((t) => gone.has(t));
      const orphan = !TEST.test(f) && (users.get(f)?.length ?? 0) > 0
        && users.get(f).every((t) => gone.has(t));
      if (dead || orphan) {
        gone.add(f);
        more = true;
      }
    }
  }
}

export function leavingPackages(refs, gone) {
  const dirs = new Map();
  for (const f of refs.tree.files) {
    const dir = /^(packages|engines)\/[^/]+(?=\/)/.exec(f)?.[0];
    if (dir) dirs.set(dir, [...dirs.get(dir) ?? [], f]);
  }
  const out = [];
  for (const [dir, files] of dirs) {
    const code = files.filter((f) => CODE.test(f) && !CONFIG.test(f));
    const src = code.filter((f) => !testish(f));
    if (!src.length || !src.every((f) => gone.has(f))) continue;
    for (const f of files) gone.add(f);
    out.push(dir);
  }
  return out;
}
