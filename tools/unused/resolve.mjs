// From an import or a path written in a file to the tracked file it means.
import path from 'node:path';

const P = path.posix;
const EXT = ['', '.ts', '.tsx', '.mjs', '.js', '.cjs', '.json', '.py',
  '/index.ts', '/index.tsx', '/index.mjs', '/index.js'];

export function packagesOf(tree) {
  const list = tree.files.filter((f) => /(^|\/)package\.json$/.test(f)
    && !/^(lab|jobs|docs|skills)\//.test(f) && !f.includes('fixtures/'));
  return list.map((f) => ({ dir: P.dirname(f), file: f,
    json: JSON.parse(tree.read(f)) }));
}

export function makeResolver(tree, packages) {
  const named = new Map(packages.map((p) => [p.json.name, p]));
  const owner = (file) => packages.filter((p) => p.dir === '.'
    || file.startsWith(`${p.dir}/`))
    .sort((a, b) => b.dir.length - a.dir.length)[0];
  const exact = (base) => {
    const at = P.normalize(base).replace(/^\.\//, '');
    for (const e of EXT) if (tree.set.has(at + e)) return at + e;
    const ts = at.replace(/\.(m?)js(x?)$/, '.$1ts$2');
    return ts !== at && tree.set.has(ts) ? ts : null;
  };
  const inPackage = (spec) => {
    const parts = spec.split('/');
    const name = spec.startsWith('@') ? parts.slice(0, 2).join('/')
      : parts[0];
    const pkg = named.get(name);
    if (!pkg) return null;
    const sub = ['.', ...parts.slice(name.split('/').length)].join('/');
    const map = pkg.json.exports;
    const to = typeof map === 'string' ? map : map?.[sub];
    const target = typeof to === 'string' ? to : to?.default;
    return exact(P.join(pkg.dir, target ?? pkg.json.main ?? sub));
  };
  const spec = (from, s) => {
    if (!s) return null;
    const clean = s.replace(/\?.*$/, '');
    if (clean.startsWith('.')) return exact(P.join(P.dirname(from), clean));
    if (clean.startsWith('@/')) {
      return exact(P.join(owner(from).dir, 'src', clean.slice(2)));
    }
    return inPackage(clean);
  };
  return { spec, exact, owner };
}
