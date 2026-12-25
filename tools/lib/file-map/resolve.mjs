// From what a file says (an import, a path, a pattern) to tracked files.
import path from 'node:path';
import { packageDir } from './repo.mjs';

const P = path.posix;
const EXTS = ['', '.ts', '.tsx', '.mjs', '.js', '.cjs', '.json', '.mts',
  '.d.mts', '.css', '.py', '/index.ts', '/index.tsx', '/index.mjs',
  '/index.js', '/__init__.py'];
/** A pattern that matches more than this names nothing in particular. */
const WIDE = 1500;

const tryFile = (repo, base) => {
  for (const ext of EXTS) {
    if (repo.files.has(base + ext)) return base + ext;
  }
  const ts = base.replace(/\.(m?)js$/, '.$1ts');
  return ts !== base && repo.files.has(ts) ? ts : null;
};

const exported = (pkg, sub) => {
  const e = pkg.exports;
  if (!e) return sub === '.' ? pkg.main ?? './index.js' : sub;
  if (typeof e === 'string') return sub === '.' ? e : null;
  const hit = e[sub];
  return typeof hit === 'string' ? hit
    : hit?.import ?? hit?.default ?? null;
};

/** The file an import names, or null for one that is not ours. */
export function resolveImport(repo, from, spec) {
  if (spec.startsWith('.')) {
    return tryFile(repo, P.join(P.dirname(from), spec));
  }
  if (spec.startsWith('@/')) {
    const root = packageDir(repo, from);
    return tryFile(repo, P.join(root, 'src', spec.slice(2)));
  }
  const parts = spec.split('/');
  const n = spec.startsWith('@') ? 2 : 1;
  const dir = repo.packages.get(parts.slice(0, n).join('/'));
  if (dir === undefined) return null;
  const sub = parts.length > n ? `./${parts.slice(n).join('/')}` : '.';
  const to = exported(repo.manifests.get(dir), sub);
  return to ? tryFile(repo, P.join(dir, to)) : null;
}

const basesOf = (repo, from, value) => {
  if (value.startsWith('/')) {
    const web = `${packageDir(repo, from)}/public`;
    return [P.join(web, value), P.join('apps/web/public', value)];
  }
  const out = [P.join(P.dirname(from), value)];
  // a loader takes a bare script name and looks one folder up
  if (/^[\w.-]+\.(ts|mts|mjs)$/.test(value)) {
    out.push(P.join(P.dirname(from), '..', value));
  }
  // "./x" in a script held as a string is from the root it runs in
  if (!value.startsWith('..')) out.push(P.normalize(value));
  if (!value.startsWith('.')) {
    out.push(P.join(packageDir(repo, from), value));
  }
  return out;
};

/** A name of wildcards and marks only says no file in particular. */
const BARE = /^[*\-_.]*\*[*\-_.]*$/;

/** Dots alone: a step to a folder, or text joining words. */
const DOTS = /^\.{1,2}(\/\.{1,2})*$/;

/** Nothing but unknown parts and separators. */
const HOLES = /^[*/.:_\s-]*\*[*/.:_\s-]*$/;

/** A pattern with no folder and no ending, such as "p*". */
const VAGUE = (v) => v.includes('*') && !v.includes('/')
  && !/\.\w+$/.test(v);

/** A script's own local server: the path is from the repository root. */
const LOCAL = /^https?:\/\/(127\.0\.0\.1|localhost)(:[^/]*)?\//;

/** What a path or pattern names: files, or one folder. */
export function resolvePath(repo, from, value) {
  const clean = value.replace(LOCAL, '').replace(/\/+$/, '')
    .replace(/[?#].*$/, '');
  if (!clean || clean.length > 200 || DOTS.test(clean)
    || HOLES.test(clean)) return {};
  for (const base of basesOf(repo, from, clean)) {
    if (base.startsWith('..')) continue;
    if (base.includes('*')) {
      const fixed = base.split('/').filter((s) => !s.includes('*'));
      if (!base.includes('/') || !fixed.length) continue;
      const hits = repo.glob(base);
      // "dir/*" says no file: it holds only as a folder's name does
      if (hits.length && hits.length <= WIDE) {
        const weak = /\/\*+$/.test(base) || BARE.test(clean)
          || VAGUE(clean);
        return weak ? { loose: hits, vague: VAGUE(clean) }
          : { files: hits };
      }
    } else if (repo.files.has(base)) return { files: [base] };
    else if (repo.dirs.has(base) && base.includes('/')) {
      return { folder: base };
    }
  }
  return {};
}
