// Run: THREE_DIR=<unpacked three 0.187.0> node run.cjs <empty folder>
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const probes = require('./probes.cjs');
const here = __dirname, root = path.resolve(here, '../../../..');
const [work] = process.argv.slice(2), lib = process.env.THREE_DIR;
if (!work || !lib) throw new Error('give a work folder and THREE_DIR');
fs.cpSync(here, work, { recursive: true });
fs.cpSync(lib, path.join(work, 'three'), { recursive: true });
const copy = (from, to) => fs.copyFileSync(path.join(root, from),
  path.join(work, to));
const models = 'lab/cap-blender/public/models/';
copy('lab/cap-perf/public/models/camera-opt/camera.glb', 'camera.glb');
copy('lab/cap-perf/public/hdr/studio_small_09_1k.hdr', 'studio.hdr');
copy(models + 'bottle.glb', 'bottle.glb');
copy(models + 'lantern.glb', 'lantern.glb');
copy('packages/social-templates/fonts/fraunces.woff2', 'fraunces.woff2');
const fonts = 'jobs/mubinflow-ae-site/build/fonts/ibm-plex-sans-arabic-';
copy(`${fonts}arabic-400.8974b3c6.woff2`, 'ar400.woff2');
copy(`${fonts}arabic-600.1587ea03.woff2`, 'ar600.woff2');
const types = { gltf: 'model/gltf+json', jpg: 'image/jpeg',
  glb: 'model/gltf-binary', html: 'text/html; charset=utf-8', css: 'text/css',
  js: 'text/javascript', wasm: 'application/wasm' };
const server = http.createServer((q, s) => {
  const f = path.join(work, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(work) || !fs.existsSync(f)) {
    s.writeHead(404);
    return s.end();
  }
  s.writeHead(200, { 'content-type': types[f.split('.').pop()] ||
    'application/octet-stream', 'content-length': fs.statSync(f).size });
  return fs.createReadStream(f).pipe(s);
});
const SIZES = { desktop: { width: 1440, height: 900 },
  phone: { width: 390, height: 844 } };
const only = process.env.ONLY?.split(',');
// the room's pieces are fetched at build time, never committed
async function prepare(browser, base) {
  await require('./room-build.cjs')(work);
  const p = await browser.newPage();
  await p.goto(`${base}clips.html`);
  await p.waitForFunction(() => window.glb, null, { timeout: 150000 });
  fs.writeFileSync(path.join(work, 'drawer-open.glb'),
    Buffer.from(await p.evaluate(() => window.glb), 'base64'));
  await p.close();
  await require('./room-build.cjs').stills(browser, base, work, SIZES);
}
server.listen(0, async () => {
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch({ args: ['--use-gl=angle',
    '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  let failed = 0;
  await prepare(browser, base);
  for (const [size, viewport] of Object.entries(SIZES)) {
    for (const name of Object.keys(probes).filter((n) =>
      !only || only.includes(n))) {
      const isPhone = size === 'phone';
      const ctx = await browser.newContext({ viewport, isMobile: isPhone,
        hasTouch: isPhone });
      const p = await ctx.newPage();
      p.setDefaultTimeout(150000);
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      try {
        const out = await probes[name](p, base, `${work}/${name}-${size}`);
        console.log(size, name, JSON.stringify(out));
      } catch (e) {
        errors.push(e.message);
      }
      if (errors.length) {
        failed += 1;
        console.log('FAIL', size, name, errors.slice(0, 3));
      }
      await ctx.close();
    }
  }
  await browser.close();
  server.close();
  console.log('failed:', failed);
  process.exitCode = failed ? 1 : 0;
});
