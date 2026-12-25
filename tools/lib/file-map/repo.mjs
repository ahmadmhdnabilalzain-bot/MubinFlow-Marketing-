// The repository as the file map sees it: the tracked paths, a reader,
// the folders and the workspace packages.
import path from 'node:path';

const json = (text) => {
  try { return JSON.parse(text); } catch { return null; }
};

/** @param {string[]} paths tracked files, repo-relative
 * @param {(p: string) => string} read */
export function repoOf(paths, read) {
  const files = new Set(paths);
  const dirs = new Set();
  for (const p of paths) {
    for (let d = path.posix.dirname(p); d !== '.';
      d = path.posix.dirname(d)) dirs.add(d);
  }
  const packages = new Map();
  const manifests = new Map();
  for (const p of paths.filter((x) => /(^|\/)package\.json$/.test(x))) {
    const pkg = json(read(p));
    if (!pkg) continue;
    const dir = path.posix.dirname(p);
    manifests.set(dir, pkg);
    if (pkg.name) packages.set(pkg.name, dir);
  }
  const memo = (fn) => {
    const seen = new Map();
    return (k) => seen.get(k) ?? seen.set(k, fn(k)).get(k);
  };
  const under = memo((dir) => paths.filter((p) => p.startsWith(`${dir}/`)));
  const glob = memo((pattern) => {
    const re = new RegExp(`^${pattern.split('**')
      .map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')
        .replace(/\*/g, '[^/]*')).join('.*')}$`);
    return paths.filter((p) => re.test(p));
  });
  return { paths, files, dirs, packages, manifests, read, under, glob };
}

/** The nearest folder above a file that holds a package.json. */
export function packageDir(repo, file) {
  let d = path.posix.dirname(file);
  while (d !== '.' && !repo.manifests.has(d)) d = path.posix.dirname(d);
  return d;
}
