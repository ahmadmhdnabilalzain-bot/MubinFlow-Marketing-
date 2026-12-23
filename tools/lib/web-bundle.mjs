// The page runtime's bundle (R2): the entry is written from the blocks
// the page uses, then esbuild folds our own packages into one classic
// script (iife, so it also opens from a file). Nothing is fetched.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ADAPTERS, NEVER_MOVES } from './web-runtime/registry.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');
const RT = path.join(ROOT, 'packages/site-runtime');
const DIR = path.join(ROOT, 'tools/lib/web-runtime');

/** The entry: only the adapters of `ids`, and the shapes as data. */
export function runtimeSource(ids, shapes = {}, words = {}, scenes = false) {
  const used = [...new Set(ids.map((i) => ADAPTERS[i]))]
    .filter(Boolean).sort((a, b) => a.join().localeCompare(b.join()));
  const imp = used.map(([f, n]) => `import { ${n} } from "${DIR}/${f}";`);
  const map = ids.filter((i) => ADAPTERS[i]).sort()
    .map((i) => `  "${i}": ${ADAPTERS[i][1]},`);
  // the stack's scene layers (three.js shapes) only for a page that asks
  if (scenes) imp.push(`import "${DIR}/markup/stack-scenes.ts";`);
  const moving = ids.some((i) => ADAPTERS[i] && !NEVER_MOVES.includes(i));
  if (moving) imp.push(`import * as pause from "${DIR}/pause.ts";`);
  return [`import { boot } from "${DIR}/core.ts";`, ...imp,
    `boot({\n${map.join('\n')}\n}, ${JSON.stringify(shapes)},\n`
    + `  ${JSON.stringify(words)}${moving ? ', pause' : ''});`,
  ''].join('\n');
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
// every import of it resolves from the site runtime's own install. No
// physics engine is bundled (the lanyard uses the runtime's own rope
// solver), so nothing else is held to a copy here.
const oneThree = { name: 'one-three', setup(b) {
  b.onResolve({ filter: /^three(\/|$)/ },
    (a) => a.pluginData === 'own' ? null
    : b.resolve(a.path, { resolveDir: RT, kind: a.kind,
      pluginData: 'own' }));
} };

// The AR viewer's three decoders (mesh, Draco, KTX2) each start a
// WebAssembly module or read their own module address, neither of which
// a single hashed script may do; AR takes plain models only (the build
// refuses the rest), so inside the viewer they are the stubs of
// site-runtime/src/web-b/ar/plain. Other importers keep the real ones.
const PLAIN = { 'libs/meshopt_decoder.module': 'meshopt',
  'loaders/DRACOLoader': 'draco', 'loaders/KTX2Loader': 'ktx2' };
const JSM = 'three/examples/jsm/';
const plainViewer = { name: 'plain-viewer', setup(b) {
  b.onResolve({ filter: /^three\/examples\/jsm\/(libs|loaders)\// },
    (a) => {
      const key = a.path.startsWith(JSM) ? a.path.slice(JSM.length, -3) : '';
      if (!PLAIN[key] || !/model-viewer/.test(a.importer)) return null;
      return { path: path.join(RT, 'src/web-b/ar/plain',
        `${PLAIN[key]}.ts`) };
    });
} };

// The client's lines (org/client-arabic) are one store of every group
// the product shows; a page reads only the groups its blocks name. A
// first pass finds the groups named in the sources that are bundled,
// the second cuts both language files to those groups.
const LINES = path.join(ROOT, 'org/client-arabic');
const SOURCE = /\.(tsx?|mjs)$/;
const readLines = (name) => JSON.parse(fs.readFileSync(
  path.join(LINES, name), 'utf8'));
// a group may stand in the held file alone (its Arabic not yet passed)
const lineGroups = () => [...new Set([
  ...Object.keys(readLines('en.json')),
  ...Object.keys(readLines('held.json').lines)])];

const linesPlugin = (used) => ({ name: 'client-lines', setup(b) {
  const groups = lineGroups();
  const names = new RegExp(`["'\`](${groups.join('|')})\\.`, 'g');
  b.onLoad({ filter: SOURCE }, (a) => {
    if (a.path.startsWith(LINES) || /node_modules/.test(a.path)) return null;
    for (const m of fs.readFileSync(a.path, 'utf8').matchAll(names)) {
      used.add(m[1]);
    }
    return null;
  });
  const cut = (all) => Object.fromEntries(Object.entries(all).filter(
    ([g]) => used.has(g)));
  b.onLoad({ filter: /client-arabic[\\/](ar|en|held)\.json$/ }, (a) => {
    const all = JSON.parse(fs.readFileSync(a.path, 'utf8'));
    // held.json keeps its groups under `lines`
    const kept = all.lines ? { lines: cut(all.lines) } : cut(all);
    return { contents: JSON.stringify(kept), loader: 'json' };
  });
} });

const pkgs = () => fs.readdirSync(path.join(ROOT, 'packages')).filter((p) =>
  fs.existsSync(path.join(ROOT, `packages/${p}/src/index.ts`)));

/** One minified script from the entry source; returns its text. */
export async function bundle(source) {
  const used = new Set();
  await build(source, [linesPlugin(used)], used, false);
  return build(source, [linesPlugin(used)], used, true);
}

/** Our own source files that end up (some bytes of them, after tree
 * shaking) in the script of `source`. */
export async function bundleInputs(source) {
  const meta = await build(source, [], new Set(), false, true);
  const out = Object.values(meta.outputs)[0].inputs;
  return Object.entries(out).filter(([f, v]) => v.bytesInOutput > 0
    && !/node_modules|^stub:|^<|^\(/.test(f)).map(([f]) =>
    path.resolve(f));
}

async function build(source, extra, used, keep, meta = false) {
  const esbuild = createRequire(path.join(RT, 'package.json'))('esbuild');
  const list = pkgs();
  const r = await esbuild.build({ stdin: { contents: source,
    resolveDir: ROOT, loader: 'ts' }, bundle: true, minify: keep,
  format: 'iife', write: false, platform: 'browser', target: 'es2022',
  logLevel: 'error', metafile: meta,
  plugins: [stubs, plainViewer, oneThree, ...extra],
  legalComments: 'none',
  alias: { '@rt': `${RT}/src`, '@src': `${ROOT}/packages`,
    ...Object.fromEntries(list.map((p) => [`@pk/${p}`,
      `${ROOT}/packages/${p}/src/index.ts`])) },
  nodePaths: list.map((p) => `${ROOT}/packages/${p}/node_modules`)
    .filter((p) => fs.existsSync(p)).concat(`${RT}/node_modules`),
  define: { 'process.env.NODE_ENV': '"production"', 'process.env': '{}' },
  loader: { '.glsl': 'text' } });
  return meta ? r.metafile : Buffer.from(r.outputFiles[0].contents);
}
