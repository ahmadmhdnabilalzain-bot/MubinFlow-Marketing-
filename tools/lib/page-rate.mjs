// The delivery check of a built page (rule 5ai): on a desktop and a
// phone, every screen held still (animations, a moving pointer) and then
// the whole page scrolled, the frames the browser draws are captured and
// judged. Without a graphics card nothing is measured and the delivery
// is held: the check never passes what it did not measure.
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { differences } from './frame-measure.mjs';
import { judgePage } from './frame-rate.mjs';
import { capture, screens, heightOf, gpuName } from './page-rate-capture.mjs';

export const NOT_MEASURED = 'not measured on a graphics card';
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.svg':
  'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'video/mp4',
  '.webm': 'video/webm' };

/** The built site's pages, as paths under its folder. */
export function pagesOf(dir, under = '') {
  return fs.readdirSync(path.join(dir, under), { withFileTypes: true })
    .flatMap((e) => {
      const rel = path.posix.join(under, e.name);
      if (e.isDirectory()) return pagesOf(dir, rel);
      return /\.html?$/i.test(e.name) ? [rel] : [];
    }).sort();
}

async function serve(dir) {
  const root = path.resolve(dir);
  const server = http.createServer((q, s) => {
    let rel = decodeURIComponent(q.url.split('?')[0]);
    if (rel.endsWith('/')) rel += 'index.html';
    const f = path.join(root, rel);
    if (!f.startsWith(root + path.sep) || !fs.existsSync(f)
      || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
    s.setHeader('content-type', TYPES[path.extname(f)]
      ?? 'application/octet-stream');
    s.end(fs.readFileSync(f));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${server.address().port}/`,
    close: () => { server.closeAllConnections(); server.close(); } };
}

async function judgeFrames({ times, frames, width, height }) {
  if (frames.length < 2) return judgePage([], []);
  const changed = await differences(['-f', 'mjpeg', '-i', '-'], width,
    height, Buffer.concat(frames));
  const n = Math.min(changed.length, times.length);
  return judgePage(times.slice(0, n), changed.slice(0, n));
}

/** One page on one profile: a row for every capture. */
async function onePage(browser, profile, url, o) {
  const context = await browser.newContext(profile.options);
  const rows = [];
  try {
    const page = await context.newPage();
    await page.goto(url, { waitUntil: 'load' });
    const tall = await heightOf(page);
    for (const s of await screens(page)) {
      const v = await judgeFrames(await capture(page, s, o));
      rows.push({ where: s.name, ...v });
    }
    if (await heightOf(page) > tall) {
      rows.push({ where: 'the end', ok: false, faults: ['the page grew '
        + 'while it was measured, so part of it was not measured'] });
    }
  } finally { await context.close(); }
  return rows;
}

/**
 * Measures a built site. Answers { ok, held, faults, rows }. `held` is
 * true when nothing could be measured. `gpu` replaces the renderer probe
 * in tests only; `dwellMs` shortens the dwell on a screen.
 */
export async function measureSite(dir, o = {}) {
  const { chromium, devices } = await import('playwright');
  const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist',
    '--enable-gpu'], ...(o.launch ?? {}) });
  let site;
  try {
    const gpu = await (o.gpu ?? gpuName)(browser);
    if (!gpu || SOFTWARE.test(gpu)) {
      return { ok: false, held: true, rows: [], faults: [`${NOT_MEASURED} `
        + `(renderer: ${gpu || 'none'}); the delivery is held`] };
    }
    const pages = pagesOf(dir);
    if (!pages.length) {
      return { ok: false, held: true, rows: [], faults: [`${NOT_MEASURED}: `
        + 'the built folder holds no page'] };
    }
    site = await serve(dir);
    const profiles = [{ name: 'desktop', options: { viewport: { width:
      1280, height: 720 } } }, { name: 'phone', options:
      devices['iPhone 13'] }];
    const rows = [];
    for (const rel of pages) {
      for (const p of profiles) {
        for (const r of await onePage(browser, p, site.url + rel, o)) {
          rows.push({ page: rel, profile: p.name, ...r });
        }
      }
    }
    const faults = rows.flatMap((r) => r.faults.map((f) => `${r.page} on `
      + `${r.profile}, ${r.where}: ${f}`));
    return { ok: faults.length === 0, held: false, rows, faults };
  } finally { site?.close(); await browser.close(); }
}

/** What stops a built site leaving us; [] when it may. */
export async function pageRateProblems(dir, o = {}) {
  if (!dir || !fs.existsSync(dir)) {
    return [`page frame rate: ${NOT_MEASURED}: there is no built folder `
      + 'to measure'];
  }
  try {
    const r = await measureSite(dir, o);
    return r.faults.map((f) => `page frame rate: ${f}`);
  } catch (e) {
    return [`page frame rate: ${NOT_MEASURED}: the check could not run (${
      String(e.message).split('\n')[0]}); the delivery is held`];
  }
}

/** The same for a site held as files in memory (the zip's). */
export async function filesRateProblems(files, o = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'page-rate-'));
  try {
    for (const f of files) {
      const to = path.resolve(dir, f.path);
      if (!to.startsWith(dir + path.sep)) continue;
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.writeFileSync(to, f.bytes);
    }
    return await pageRateProblems(dir, o);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

if (process.argv[1] && import.meta.url.endsWith(
  path.basename(process.argv[1]))) {
  const r = await measureSite(process.argv[2]);
  console.log(JSON.stringify(r, null, 1));
  process.exitCode = r.ok ? 0 : 1;
}
