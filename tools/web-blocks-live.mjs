#!/usr/bin/env node
// Live proof of the web block catalogue (R1, LEDGER 4kg). For every
// descriptor it mounts the block with its default props on one test
// page in headless Chromium (software GL) and records: mounted with no
// console error, frames painted, the reduced-motion result and the gzip
// size against the budget. Blocks that are markup or a bake run in
// Node and report the size of what they make. No paid call is made.
//   node --import tsx tools/web-blocks-live.mjs [--out file] [--only id]
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { collect } from './gen-web-blocks.mjs';
import { buildFixtures } from './live/web-blocks/fixtures.mjs';
import { report } from './live/web-blocks/report.mjs';

const ROOT = process.cwd();
const RT = path.join(ROOT, 'packages/site-runtime');
const req = createRequire(path.join(RT, 'package.json'));
const esbuild = req('esbuild');
const { chromium } = req('playwright-core');
const { findChromium } = await import('../packages/site-look/src/chromium.ts');
const { defaultsOf } = await import(
  '../packages/site-runtime/src/web-blocks.ts');
const { bakeFor } = await import('./live/web-blocks/bake.ts');

const arg = (k) => { const i = process.argv.indexOf(k);
  return i > 0 ? process.argv[i + 1] : null; };
const OUT = arg('--out') ?? 'docs/verification/w-reach-web-catalogue.txt';
const ONLY = arg('--only');

const pkgs = fs.readdirSync('packages').filter((p) =>
  fs.existsSync(`packages/${p}/src/index.ts`));
const alias = { '@rt': `${RT}/src`, '@src': `${ROOT}/packages`,
  ...Object.fromEntries(pkgs.map((p) => [`@pk/${p}`,
    `${ROOT}/packages/${p}/src/index.ts`])) };
const nodePaths = pkgs.map((p) => `${ROOT}/packages/${p}/node_modules`)
  .filter((p) => fs.existsSync(p));

const blocks = (await collect()).filter((d) => !ONLY || d.id === ONLY);
const fx = await buildFixtures();

// A package barrel may import a Node-only module the browser never
// runs (site-shaders renders with Playwright on the server); those
// become empty modules in the page bundle only.
const stubs = { name: 'stubs', setup(b) {
  const node = 'node:.*|fs|path|os|util|module|zlib|url|crypto|child_process';
  const any = `^(${node}|playwright-core|@napi-rs/canvas)$`;
  b.onResolve({ filter: new RegExp(any) },
    (a) => ({ path: a.path, namespace: 'stub' }));
  b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({
    contents: 'export default {}; export const existsSync = () => false;',
    loader: 'js' }));
} };

// One page bundle holds every adapter.
const page = await esbuild.build({
  entryPoints: [path.join(ROOT, 'tools/live/web-blocks/page.ts')],
  bundle: true, format: 'esm', write: false, platform: 'browser',
  splitting: true, outdir: path.join(ROOT, 'dist-live'), entryNames: 'page',
  chunkNames: 'chunk-[hash]', target: 'es2022', alias, nodePaths,
  logLevel: 'error',
  plugins: [stubs], define: { 'process.env.NODE_ENV': '"production"',
    'process.env': '{}' },
  loader: { '.glsl': 'text' } });
const files = Object.fromEntries(page.outputFiles.map((o) =>
  [`/${path.basename(o.path)}`, o.text]));

const TYPES = { '.html': 'text/html', '.js': 'text/javascript',
  '.glb': 'model/gltf-binary', '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.json': 'application/json',
  '.m3u8': 'application/vnd.apple.mpegurl', '.ts': 'video/mp2t',
  '.m4s': 'video/iso.segment', '.jpg': 'image/jpeg' };
const server = http.createServer((rq, rs) => {
  const p = (rq.url ?? '/').split('?')[0];
  if (p === '/') {
    return rs.writeHead(200, { 'content-type': 'text/html' }).end(
      '<!doctype html><meta charset=utf-8><body>'
      + '<script type="module" src="/page.js"></script>');
  }
  if (p === '/favicon.ico') return rs.writeHead(204).end();
  if (files[p]) {
    return rs.writeHead(200, { 'content-type': 'text/javascript' })
      .end(files[p]);
  }
  if (p.startsWith('/basis/')) {
    const b = path.join(RT, 'node_modules/three/examples/jsm/libs/basis',
      p.slice(7));
    if (fs.existsSync(b)) {
      return rs.writeHead(200, { 'content-type': b.endsWith('.js') ?
        'text/javascript' : 'application/wasm' }).end(fs.readFileSync(b));
    }
  }
  const f = p.startsWith('/fx/') ? path.join(fx.dir, p.slice(4)) : null;
  if (p.startsWith('/fx/m/')) {
    return setTimeout(() => rs.writeHead(200).end(Buffer.alloc(40000)), 300);
  }
  if (f && fs.existsSync(f) && fs.statSync(f).isFile()) {
    const buf = fs.readFileSync(f);
    return rs.writeHead(200, { 'content-type': TYPES[path.extname(f)]
      ?? 'application/octet-stream', 'accept-ranges': 'bytes',
    'content-length': buf.length }).end(buf);
  }
  rs.writeHead(404).end();
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const exe = findChromium();
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } :
  {}), args: ['--use-gl=angle', '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--no-sandbox',
  '--autoplay-policy=no-user-gesture-required'] });

async function liveRun(d, reduced) {
  const ctx = await browser.newContext({ viewport: { width: 640, height: 480 },
    reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  pg.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  const res = { errors, mounted: false, note: '', stats: null };
  try {
    await pg.goto(base);
    await pg.waitForFunction('window.__ready === true', null,
      { timeout: 20000 });
    const p = defaultsOf(d.props);
    const r = await Promise.race([
      pg.evaluate(([id, props, red]) => window.__run(id, props, red),
        [d.id, p, reduced]),
      new Promise((_, no) => setTimeout(() => no(new Error(
        'mount timed out after 30 s')), 30000))]);
    res.mounted = true; res.note = r.note;
    await pg.waitForTimeout(1800);
    res.stats = await pg.evaluate('window.__stats()');
  } catch (e) { res.errors.push(`mount failed: ${String(e.message ?? e)
    .split('\n')[0].slice(0, 300)}`); }
  await ctx.close();
  return res;
}

// Own gzip size of a block's mount: the module with its engines
// (three.js, hls.js, react) left out, as the page loads those once.
async function sizeOf(d) {
  const folder = d.package.endsWith('site-runtime')
    ? fs.readdirSync(`${RT}/src/web-b`, { withFileTypes: true })
      .filter((e) => e.isDirectory()).map((e) => e.name).find((f) => {
      const t = fs.readFileSync(`${RT}/src/web-b/${f}/index.ts`, 'utf8');
      return new RegExp(`\\b${d.mount}\\b`).test(t)
        || fs.readdirSync(`${RT}/src/web-b/${f}`).some((x) =>
          new RegExp(`export (async )?(function|const) ${d.mount}\\b`)
            .test(fs.readFileSync(`${RT}/src/web-b/${f}/${x}`, 'utf8')));
    }) : null;
  const name = d.package.replace('@payroll/marketing-', '');
  const own = folder ? null : fs.readdirSync(`packages/${name}/src`)
    .find((f) => /\.tsx?$/.test(f) && new RegExp(
      `export (async )?(function|const) ${d.mount}\\b`).test(
      fs.readFileSync(`packages/${name}/src/${f}`, 'utf8')));
  const from = folder ? `@rt/web-b/${folder}` : own ?
    `@src/${name}/src/${own.replace(/\.tsx?$/, '')}` : `@pk/${name}`;
  const r = await esbuild.build({ stdin: { contents:
    `export { ${d.mount} } from "${from}";`, resolveDir: ROOT,
  loader: 'ts' }, bundle: true, minify: true, format: 'esm', write: false,
  platform: 'browser', target: 'es2022', alias, nodePaths,
  external: ['three', 'three/*', 'hls.js', 'motion', 'lenis', 'react',
    'react/*', 'react-dom', 'react-dom/*', 'vanilla-cookieconsent',
    'node:*', 'fs', 'path', 'child_process', 'os', 'url', 'zlib',
    'playwright-core', '@napi-rs/canvas'],
  logLevel: 'silent' });
  return gzipSync(r.outputFiles[0].contents).length;
}

const rows = [];
for (const d of blocks) {
  const row = { d, normal: null, reduced: null, size: null, bake: null };
  const run = bakeFor(d.id);
  if (d.kind === 'mount') {
    row.normal = await liveRun(d, false);
    row.reduced = await liveRun(d, true);
    try { row.size = await sizeOf(d); } catch (e) {
      row.sizeError = String(e.message).split('\n')[0].slice(0, 120); }
  } else if (run) {
    try { row.bake = await run(defaultsOf(d.props)); } catch (e) {
      row.bake = { bytes: 0, note: '', error: String(e.message ?? e)
        .split('\n')[0].slice(0, 160) }; }
  }
  rows.push(row);
  console.log(`${d.id}: ${row.normal ? (row.normal.mounted ? 'mounted' :
    'FAILED') : row.bake ? (row.bake.error ? 'FAILED' : 'baked') : '-'}`);
}
await browser.close();
server.close();
const text = report(rows, { os: `${os.platform()} ${os.release()}` });
if (!ONLY || arg('--out')) {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, text);
}
console.log(text.split('\n').slice(0, 12).join('\n'));
