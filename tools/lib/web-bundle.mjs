// The page runtime's bundle (R2): the entry is written from the blocks
// the page uses, then esbuild folds our own packages into one classic
// script (iife, so it also opens from a file). Nothing is fetched.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ADAPTERS } from './web-runtime/registry.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');
const RT = path.join(ROOT, 'packages/site-runtime');
const DIR = path.join(ROOT, 'tools/lib/web-runtime');

/** The entry: only the adapters of `ids`, and the shapes as data. */
export function runtimeSource(ids, shapes = {}) {
  const used = [...new Set(ids.map((i) => ADAPTERS[i]))]
    .filter(Boolean).sort((a, b) => a.join().localeCompare(b.join()));
  const imp = used.map(([f, n]) => `import { ${n} } from "${DIR}/${f}";`);
  const map = ids.filter((i) => ADAPTERS[i]).sort()
    .map((i) => `  "${i}": ${ADAPTERS[i][1]},`);
  return [`import { boot } from "${DIR}/core.ts";`, ...imp,
    `boot({\n${map.join('\n')}\n}, ${JSON.stringify(shapes)});`, ''].join('\n');
}

const stubs = { name: 'stubs', setup(b) {
  const node = 'node:.*|fs|path|os|util|module|zlib|url|crypto|child_process';
  b.onResolve({ filter: new RegExp(`^(${node}|playwright-core|`
    + '@napi-rs/canvas)$') }, (a) => ({ path: a.path, namespace: 'stub' }));
  b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({
    contents: 'export default {}; export const existsSync = () => false;',
    loader: 'js' }));
} };

// One copy of three.js: a model made by another copy is not drawn, so
// every import of it resolves from the site runtime's own install. The
// physics engine (rapier) is held to the same copy, so a package that
// carries it never leaves a path the bundle cannot resolve.
const oneThree = { name: 'one-three', setup(b) {
  b.onResolve({ filter: /^(three(\/|$)|@dimforge\/rapier3d-compat$)/ },
    (a) => a.pluginData === 'own' ? null
    : b.resolve(a.path, { resolveDir: RT, kind: a.kind,
      pluginData: 'own' }));
} };

const pkgs = () => fs.readdirSync(path.join(ROOT, 'packages')).filter((p) =>
  fs.existsSync(path.join(ROOT, `packages/${p}/src/index.ts`)));

/** One minified script from the entry source; returns its text. */
export async function bundle(source) {
  const esbuild = createRequire(path.join(RT, 'package.json'))('esbuild');
  const list = pkgs();
  const r = await esbuild.build({ stdin: { contents: source,
    resolveDir: ROOT, loader: 'ts' }, bundle: true, minify: true,
  format: 'iife', write: false, platform: 'browser', target: 'es2022',
  logLevel: 'error', plugins: [stubs, oneThree], legalComments: 'none',
  alias: { '@rt': `${RT}/src`, '@src': `${ROOT}/packages`,
    ...Object.fromEntries(list.map((p) => [`@pk/${p}`,
      `${ROOT}/packages/${p}/src/index.ts`])) },
  nodePaths: list.map((p) => `${ROOT}/packages/${p}/node_modules`)
    .filter((p) => fs.existsSync(p)).concat(`${RT}/node_modules`),
  define: { 'process.env.NODE_ENV': '"production"', 'process.env': '{}' },
  loader: { '.glsl': 'text' } });
  return Buffer.from(r.outputFiles[0].contents);
}
