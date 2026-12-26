// An idea no ready part does can be built: the web developer writes one
// module over the shared parts (models come from the Blender road, never
// formed by code). Code reads it first, the built page is tried with it
// in a real browser, a second agent reads it, and only then is it filed
// to the catalogue (org/own-modules.json) for the next order.
// The source checks are not a sandbox: they stop an outside address,
// storage and eval, not a hostile writer.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ROOT } from './actions.mjs';

const site = createRequire(new URL('../../packages/site-runtime/package.json',
  import.meta.url));
export const CATALOGUE = 'org/own-modules.json';
export const MODULE_KB = 700;
const FORBIDDEN = [
  [/\beval\s*\(|\bnew\s+Function\b|\bimport\s*\(/, 'runs text as code'],
  [/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/,
    'calls the network'],
  [/["'`](?:https?:)?\/\/[a-z0-9]/i, 'names an outside address'],
  [/localStorage|sessionStorage|document\.cookie|indexedDB/,
    'keeps data on the visitor'],
];

export const SHARED = 'You may import only "three" (and "three/...") and '
  + 'the shared parts under "./src/" (for example "./src/interact/tilt").';

/** Why this source may not ship; [] when it may. */
export const sourceFaults = (code) => FORBIDDEN
  .filter(([re]) => re.test(code)).map(([, why]) => `the module ${why}`)
  .concat(/export\s+default\s+(async\s+)?function/.test(code) ? []
    : ['the module has no "export default function mount()"']);

const allowed = (p) => p === 'three' || p.startsWith('three/')
  || p.startsWith('./src/') || p.startsWith('../') || p.startsWith('./');

/** The filed source of module `id` as it now is on disk, or undefined. */
export function filedCode(id, root = ROOT) {
  const file = path.join(root, 'org', 'own-modules', `${id}.ts`);
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8').trim()
    : undefined;
}

/** The module as one script, or a list of faults. */
export async function bundle(code, d = {}) {
  const bad = sourceFaults(code);
  if (bad.length) return { bad };
  const esbuild = d.esbuild ?? site('esbuild');
  const guard = { name: 'shared-parts-only', setup(build) {
    build.onResolve({ filter: /.*/ }, (a) => (/^$|module\.ts$|<stdin>/
      .test(a.importer)) && !allowed(a.path)
      ? { errors: [{ text: `import of "${a.path}" is not allowed` }] }
      : null);
  } };
  try {
    const out = await esbuild.build({ stdin: { contents:
      `${code}\n`, resolveDir: path.join(ROOT, 'packages', 'site-runtime'),
    sourcefile: 'module.ts', loader: 'ts' }, bundle: true, minify: true,
    format: 'iife', globalName: 'mfOwn', write: false, logLevel: 'silent',
    plugins: [guard], target: 'es2022' });
    const js = `${out.outputFiles[0].text}mfOwn.default();\n`;
    const kb = Math.round(Buffer.byteLength(js) / 1024);
    return kb > MODULE_KB ? { bad: [`the module is ${kb} KB, over ${
      MODULE_KB}`] } : { js };
  } catch (e) {
    if (!e.errors) throw e;
    return { bad: e.errors.map((x) => `the module does not build: ${x.text}`) };
  }
}

/** Puts a module beside the page and calls it; again replaces it. */
export function inject(file, id, js) {
  const dir = path.join(path.dirname(file), 'own');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${id}.js`), js);
  const tag = `<script defer src="own/${id}.js"></script>`;
  const html = fs.readFileSync(file, 'utf8').split(tag).join('');
  fs.writeFileSync(file, html.includes('</body>')
    ? html.replace('</body>', `${tag}</body>`) : `${html}${tag}`);
}

export const catalogue = (root = ROOT) => {
  const f = path.join(root, CATALOGUE);
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).modules
    : [];
};

/** Files a proven module: its source and its line in the catalogue. */
export function fileModule(entry, code, root = ROOT) {
  const source = `org/own-modules/${entry.id}.ts`;
  fs.mkdirSync(path.join(root, 'org', 'own-modules'), { recursive: true });
  fs.writeFileSync(path.join(root, source), `${code.trim()}\n`);
  const rest = catalogue(root).filter((m) => m.id !== entry.id);
  fs.writeFileSync(path.join(root, CATALOGUE), `${JSON.stringify({
    modules: [...rest, { ...entry, source }] }, null, 1)}\n`);
}
