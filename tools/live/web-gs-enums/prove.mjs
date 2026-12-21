// Free proof of unit gs-web-enums (LEDGER 4kg): glyph columns, metal paint,
// the squish switch, the scrub control and the exit prompt, placed by the
// real assembler and driven in headless Chromium at 1440 and 375 wide,
// normal and reduced motion, English and Arabic words. No model call, no
// order, no spend. Numbers only; nothing is judged (4tr).
//   node --import tsx tools/live/web-gs-enums/prove.mjs <out-dir>
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { assemble } from '../../lib/web-assemble.mjs';
import { FILES, MOUNTS, mountOf, pageOf }
  from '../web-capc-wire/mounts.mjs';
import { decide, encode, COOKIE_NAME }
  from '../../../packages/site-runtime/src/consent/state.ts';

const out = path.resolve(process.argv[2] ?? 'lab/gs-web-enums/run');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const say = (s) => process.stdout.write(`${s}\n`);
const mk = (id, props, inner) => mountOf(id, props)
  .replace(MOUNTS[id].inner, inner);
const glyphs = mk('bg-retro', { kind: 'glyphs' }, '<h2>Night roast</h2>');
const metalEn = mk('bg-liquid', { kind: 'metal' }, '<h2>Dorata</h2>');
const metalAr = mk('bg-liquid', { kind: 'metal' }, '<h2>دورا</h2>')
  .replace('<div', '<div dir="rtl" lang="ar"');
const squish = mk('micro-tactile', { mode: 'squish' },
  '<label>Send me the monthly note</label>'
  + '<input type="checkbox" id="note" name="note">');
const scrub = mk('micro-tactile', { mode: 'scrub' },
  '<label>Guests</label><input type="range" id="guests" min="1" max="12"'
  + ' step="1" value="4">');
const exit = mk('site-utils', { mode: 'exit' },
  '<p>Before you go: the Saturday tasting has two seats left.</p>');
const body = [glyphs, metalEn, metalAr, squish, scrub, exit].join('\n');
const r = await assemble(pageOf([], body), { dir: out, files: FILES });
say(`assemble ok: ${r.ok}; blocks: ${r.blocks.length}`);
if (!r.ok) { say(JSON.stringify(r.faults)); process.exit(1); }
fs.writeFileSync(path.join(out, 'index.html'), r.html);
const srv = http.createServer((q, s) => {
  if (q.url === '/favicon.ico') return s.writeHead(204).end();
  const f = path.join(out, q.url === '/' ? 'index.html' : q.url.slice(1));
  if (!f.startsWith(out) || !fs.existsSync(f)) return s.writeHead(404).end();
  s.writeHead(200, { 'content-type': f.endsWith('.js')
    ? 'text/javascript' : 'text/html' }).end(fs.readFileSync(f));
});
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const req = createRequire(path.resolve('packages/site-runtime/package.json'));
const { chromium } = req('playwright-core');
const { findChromium } = await import(
  '../../../packages/site-look/src/chromium.ts');
const b = await chromium.launch({ executablePath: await findChromium(),
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader'] });
let bad = 0;
const check = (name, ok, got) => { if (!ok) bad++;
  say(`  ${ok ? 'ok  ' : 'FAIL'} ${name}: ${got}`); };
const url = `http://127.0.0.1:${srv.address().port}/`;
// Colour numbers of a mount's pixels, from a screenshot read in the page.
const pixels = (p, sel) => p.locator(sel).first().screenshot()
  .then((buf) => p.evaluate(async (b64) => {
    const img = new Image(); img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    const seen = new Set(); let sat = 0, lit = 0;
    for (let i = 0; i < d.length; i += 4) {
      const mx = Math.max(d[i], d[i + 1], d[i + 2]);
      const mn = Math.min(d[i], d[i + 1], d[i + 2]);
      sat = Math.max(sat, mx - mn); if (mx > 90) lit++;
      seen.add(`${d[i] >> 4},${d[i + 1] >> 4},${d[i + 2] >> 4}`);
    }
    return { colours: seen.size, sat, lit };
  }, buf.toString('base64')));
const hostOf = (id, n = 0) => `[data-mf-block="${id}"] >> nth=${n}`;
for (const [w, h, phone] of [[1440, 900, false], [375, 800, true]]) {
  for (const reduced of [false, true]) {
    say(`${w} px, ${reduced ? 'reduced motion' : 'normal'}`);
    const c = await b.newContext({ viewport: { width: w, height: h },
      isMobile: phone, hasTouch: phone,
      reducedMotion: reduced ? 'reduce' : 'no-preference' });
    const p = await c.newPage(); const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
    await p.goto(url); await p.waitForTimeout(1500);
    const g = await pixels(p, hostOf('bg-retro'));
    check('glyph columns drawn', g.colours > 6 && g.lit > 50,
      `${g.colours} tones, ${g.lit} lit pixels`);
    check('glyphs stay grey or paper', g.sat <= 40, `max spread ${g.sat}`);
    for (const [n, name] of [[0, 'metal, English'], [1, 'metal, Arabic']]) {
      const m = await pixels(p, hostOf('bg-liquid', n));
      check(`${name} painted`, m.colours > 8, `${m.colours} tones`);
      const info = await p.evaluate((i) => {
        const e = document.querySelectorAll('[data-mf-block="bg-liquid"]')[i];
        return { state: e.dataset.mfState, canvas: !!e.querySelector('canvas'),
          words: e.textContent.trim().length > 0 };
      }, n);
      check(`${name} mounted, words kept`, info.state === 'mounted'
        && info.canvas && info.words, JSON.stringify(info));
    }
    // squish
    const sw = p.locator('[data-mf-block="micro-tactile"] [role=switch]');
    await p.evaluate(() => {
      window.__n = 0;
      document.getElementById('note').addEventListener('change',
        () => window.__n++);
      return 0;
    });
    await sw.click(); await p.waitForTimeout(150);
    let s = await p.evaluate(() => [document.getElementById('note').checked,
      window.__n]);
    check('squish click sets the real checkbox', s[0] === true && s[1] === 1,
      `checked ${s[0]}, change events ${s[1]}`);
    await sw.focus(); await p.keyboard.press('Space');
    await p.waitForTimeout(150);
    s = await p.evaluate(() => [document.getElementById('note').checked,
      window.__n]);
    check('squish keyboard clears it', s[0] === false && s[1] === 2,
      `checked ${s[0]}, change events ${s[1]}`);
    // scrub
    await p.evaluate(() => {
      window.__m = 0; const i = document.getElementById('guests');
      i.addEventListener('change', () => window.__m++);
    });
    const sp = p.locator('[role=spinbutton]');
    await sp.focus(); await p.keyboard.press('ArrowUp');
    await p.keyboard.press('ArrowUp'); await p.waitForTimeout(100);
    let v = await p.evaluate(() => [document.getElementById('guests').value,
      window.__m]);
    check('scrub arrows move the real range', v[0] === '6' && v[1] >= 1,
      `value ${v[0]}, change events ${v[1]}`);
    await p.keyboard.type('9'); await p.keyboard.press('Enter');
    await p.waitForTimeout(100);
    v = await p.evaluate(() => document.getElementById('guests').value);
    check('scrub typed number lands', v === '9', `value ${v}`);
    // exit
    const box = () => p.evaluate(() => {
      const e = document.querySelector('[data-mf-block="site-utils"]');
      return { hidden: e.hidden, role: e.getAttribute('role') };
    });
    const leave = () => p.evaluate(() => document.dispatchEvent(
      new MouseEvent('mouseout', { clientY: 0, relatedTarget: null,
        bubbles: true })));
    await leave(); await p.waitForTimeout(100);
    let e0 = await box();
    check('exit silent before a consent choice', e0.hidden === true,
      JSON.stringify(e0));
    await c.addCookies([{ name: COOKIE_NAME, value: encode(decide({})),
      url }]);
    await p.evaluate(() => history.pushState({}, '', '#x'));
    await p.goBack().catch(() => {}); await p.waitForTimeout(150);
    e0 = await box();
    check('a back gesture never opens it', e0.hidden === true,
      JSON.stringify(e0));
    await leave(); await p.waitForTimeout(150);
    e0 = await box();
    if (phone) {
      check('a touch screen is never asked', e0.hidden === true,
        JSON.stringify(e0));
    } else {
      check('opens once after consent', e0.hidden === false
        && e0.role === 'dialog', JSON.stringify(e0));
      await p.keyboard.press('Escape'); await p.waitForTimeout(100);
      await leave(); await p.waitForTimeout(100);
      const e1 = await box();
      check('closes with Escape and does not return', e1.hidden === true,
        JSON.stringify(e1));
    }
    check('no console error', errs.length === 0,
      `${errs.length} ${errs[0] ?? ''}`);
    await p.screenshot({ path: path.join(out,
      `${w}-${reduced ? 'reduced' : 'normal'}.png`) });
    await c.close();
  }
}
await b.close(); srv.close();
say(bad ? `${bad} check(s) failed` : 'all checks passed');
process.exit(bad ? 1 : 0);
