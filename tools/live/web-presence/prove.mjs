// The free two-browser proof of live-cursors (W-GAP-CURSORS, 4kg):
// the block is not on client pages (a built site has no relay), so the
// assembler refuses it and the proof bundles the runtime itself, served
// with the relay beside it on one address. Real Chromium visitors
// move, leave, hide, and arrive with reduced motion, a touch screen, a
// privacy signal and no script. Every step is a number; no look is
// judged (4tr). No paid call, no network beyond 127.0.0.1.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { keep, launch } from '../../lib/web-browser-keep.mjs';
import { createHash } from 'node:crypto';
import { assemble, cspOf } from '../../lib/web-assemble.mjs';
import { bundle, runtimeSource } from '../../lib/web-bundle.mjs';
import { pauseWords } from '../../lib/web-words.mjs';
import { serve } from
  '../../../packages/site-runtime/relay/node-server.mjs';

const PAGE = (props) => '<!doctype html>\n<html lang="en" dir="ltr"><head>'
  + '<meta charset="utf-8"><meta name="viewport" content="width='
  + 'device-width,initial-scale=1"><title>Marsa Roasters</title></head>'
  + '<body style="margin:0;font:18px/1.5 system-ui"><h1>Marsa Roasters'
  + '</h1><main data-mf-block="live-cursors" data-mf-props=\''
  + `${JSON.stringify(props)}' style="min-height:640px;padding:1.5rem">`
  + '<p>Small batches, roasted in Al Quoz on Thursdays.</p></main>'
  + '</body></html>';

const wait = (ms) => new Promise((d) => setTimeout(d, ms));
/** Polls until the page's own check holds (a slow machine is not a
 * fault); resolves true or false after `ms`. */
const until = (page, fn, arg, ms = 15000) => page.waitForFunction(fn, arg,
  { timeout: ms, polling: 50 }).then(() => true, () => false);
const NEAR = ([fx, fy]) => {
  const host = document.querySelector('[data-mf-block]');
  const el = document.querySelector('[data-mf-block] > div > span');
  if (!el) return false;
  const h = host.getBoundingClientRect(), r = el.getBoundingClientRect();
  return Math.abs((r.left + r.width / 2 - h.left) / h.width - fx) < 0.02
    && Math.abs((r.top + r.height / 2 - h.top) / h.height - fy) < 0.02;
};
const COUNT_IS = (n) => document.querySelectorAll(
  '[data-mf-block] > div[aria-hidden] > span').length === n;
const RINGS = () => document.querySelectorAll(
  '[data-mf-block] > div[aria-hidden] > span').length;
const RING_AT = () => {
  const host = document.querySelector('[data-mf-block]');
  const el = document.querySelector('[data-mf-block] > div > span');
  if (!el) return null;
  const h = host.getBoundingClientRect(), r = el.getBoundingClientRect();
  return { x: (r.left + r.width / 2 - h.left) / h.width,
    y: (r.top + r.height / 2 - h.top) / h.height };
};

/** The proof's own page: the runtime of the one block, no assembler. */
async function runtimeOnly(dir, props) {
  const code = await bundle(runtimeSource(['live-cursors'], {},
    await pauseWords()));
  const hash = `sha384-${createHash('sha384').update(code).digest('base64')}`;
  const tag = `<meta http-equiv="Content-Security-Policy"\n content="${
    cspOf(hash)}">\n<script src="mf-runtime.js" defer\n integrity="${
    hash}"></script>`;
  const page = PAGE(props).replace('data-mf-props=',
    'data-mf-at="0" data-mf-props=').replace('</head>', `${tag}</head>`);
  fs.writeFileSync(path.join(dir, 'mf-runtime.js'), code);
  fs.writeFileSync(path.join(dir, 'index.html'), page);
  return page;
}

export async function prove(chromiumPath) {
  const log = [], ok = (name, pass, detail = '') => {
    log.push({ name, pass: !!pass, detail });
  };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cursors-'));
  const refused = await assemble(PAGE({ on: true }), { dir, files: [] });
  ok('the assembler refuses the block on a client page', !refused.ok
    && /cannot be placed/.test(refused.faults.join(' ')),
  refused.faults?.[0] ?? '');
  const html = await runtimeOnly(dir, { on: true, lang: 'en', max: 8,
    relay: '/mf-presence' });
  ok('the page policy gains no host', /connect-src 'self' blob: data:;/
    .test(html) && !/https?:\/\//.test(
    html.match(/Content-Security-Policy[\s\S]*?">/)[0]));
  const s = keep(await serve({ port: 0, site: dir }));
  const url = `http://127.0.0.1:${s.port}/`;
  const req = createRequire(path.resolve('packages/site-runtime/package.json'));
  const browser = await launch(req('playwright-core').chromium, {
    executablePath: chromiumPath });
  const open = async (o = {}, init = '') => {
    const ctx = await browser.newContext({ viewport: { width: 1280,
      height: 900 }, ...o });
    if (init) await ctx.addInitScript(init);
    const page = await ctx.newPage(), errs = [], posts = [], hosts = new Set();
    page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
    page.on('pageerror', (e) => errs.push(String(e)));
    page.on('request', (r) => {
      hosts.add(new URL(r.url()).host);
      if (r.method() === 'POST') posts.push(r.postData());
    });
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__mf?.done, null,
      { timeout: 15000 }).catch(() => undefined);
    return { ctx, page, errs, posts, hosts };
  };
  const at = async (p, fx, fy) => {
    const b = await p.locator('main').boundingBox();
    await p.mouse.move(b.x + b.width * fx, b.y + b.height * fy,
      { steps: 6 });
  };
  try {
    const A = await open(), B = await open();
    await wait(300);
    ok('both visitors are listening', s.relay.stats().listeners === 2,
      JSON.stringify(s.relay.stats()));
    await at(A.page, 0.25, 0.5);
    ok('B sees one ring for A', await until(B.page, COUNT_IS, 1));
    ok('A sees none of its own', await A.page.evaluate(RINGS) === 0);
    ok('the ring is where A pointed (share of the box)',
      await until(B.page, NEAR, [0.25, 0.5]),
      JSON.stringify(await B.page.evaluate(RING_AT)));
    await at(A.page, 0.7, 0.2);
    ok('the ring follows A to a new place',
      await until(B.page, NEAR, [0.7, 0.2]),
      JSON.stringify(await B.page.evaluate(RING_AT)));
    ok('what A sent is an id and a position, nothing else',
      A.posts.length > 0 && A.posts.every((t) => {
        const k = Object.keys(JSON.parse(t)).sort().join();
        return k === 'id,x,y' || k === 'gone,id';
      }), `${A.posts.length} posts`);
    ok('the page spoke only to its own address',
      [...A.hosts].join() === `127.0.0.1:${s.port}`, [...A.hosts].join());
    ok('no cookie, no local or session storage, no database', (
      (await A.ctx.cookies()).length === 0)
      && await A.page.evaluate(async () => localStorage.length === 0
        && sessionStorage.length === 0
        && (await indexedDB.databases()).length === 0));
    const C = await open({ reducedMotion: 'reduce' });
    await wait(300);
    ok('reduced motion: no listener, no ring, no button',
      s.relay.stats().listeners === 2 && await C.page.evaluate(RINGS) === 0
      && await C.page.locator('main button').count() === 0);
    const D = await open({ hasTouch: true, isMobile: true });
    ok('a touch screen stays off', s.relay.stats().listeners === 2
      && await D.page.evaluate(RINGS) === 0);
    const E = await open({}, 'Object.defineProperty(navigator,'
      + '"doNotTrack",{get:()=>"1"})');
    ok('a Do Not Track visitor stays off', s.relay.stats().listeners === 2
      && await E.page.evaluate(RINGS) === 0);
    const F = await browser.newContext({ javaScriptEnabled: false });
    const fp = await F.newPage(); await fp.goto(url);
    ok('no script: the words stay, no ring and no button',
      await fp.locator('main').innerText() .then((t) => /Small batches/
        .test(t) && !/visitors/.test(t)));
    await B.page.click('main button'); await wait(300);
    ok('B hides: it leaves the relay', s.relay.stats().listeners === 1,
      JSON.stringify(s.relay.stats()));
    await at(A.page, 0.4, 0.4); await wait(600);
    ok('while hidden B sees no ring', await B.page.evaluate(RINGS) === 0);
    await B.page.click('main button'); await wait(300);
    await at(A.page, 0.5, 0.5);
    ok('B shows again and sees A', await until(B.page, COUNT_IS, 1));
    await A.ctx.close();
    ok('A leaves: the ring goes', await until(B.page, COUNT_IS, 0));
    ok('no console error in any visitor', [B, C, D, E].every(
      (v) => v.errs.length === 0), [B, C, D, E].flatMap((v) => v.errs)
      .join(' | '));
    await F.close();
    for (const v of [B, C, D, E]) await v.ctx.close();
  } finally {
    await browser.close(); await s.close();
  }
  return log;
}
