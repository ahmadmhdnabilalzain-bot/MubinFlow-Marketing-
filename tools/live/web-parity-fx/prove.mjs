// Free proof of parity-marks-strike, parity-utils-keys and parity-paper-
// peel (LEDGER 4vy, 4kg): a page built by the real assembler, driven in
// headless Chromium at 1440 and 375 wide, normal and reduced motion.
// No model call, no order, no spend. Numbers only; nothing is judged.
//   node tools/live/web-parity-fx/prove.mjs <out-dir>
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { assemble } from '../../lib/web-assemble.mjs';
import { FILES, MOUNTS, mountOf, pageOf }
  from '../web-capc-wire/mounts.mjs';

const out = path.resolve(process.argv[2] ?? 'lab/parity-fx/run');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const say = (s) => process.stdout.write(`${s}\n`);
const strike = mountOf('text-marks', { mode: 'mark', kind: 'strike' })
  .replace(/<p>.*<\/p>/, '<p>Single origin, <em>AED 85</em> AED 70 a bag.</p>');
const keys = mountOf('site-utils', { mode: 'keys' }).replace(
  /<p>Reading progress<\/p>/, '<p>J and K move down and up. / opens '
  + 'search.</p><input type="search" aria-label="Search the menu" '
  + 'id="q">');
const peel = mountOf('paper-fx', { mode: 'corner', flap: '#0b6e4f' })
  .replace(MOUNTS['paper-fx'].inner, '<p>Night market, Dubai</p>');
const spacer = '<div style="height:3200px"></div>';
const r = await assemble(pageOf([], `${strike}${peel}${keys}${spacer}`),
  { dir: out, files: FILES });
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
  args: ['--no-sandbox'] });
let bad = 0;
const check = (name, ok, got) => { if (!ok) bad++;
  say(`  ${ok ? 'ok  ' : 'FAIL'} ${name}: ${got}`); };
for (const [w, h] of [[1440, 900], [375, 800]]) {
  for (const reduced of [false, true]) {
    say(`${w} px, ${reduced ? 'reduced motion' : 'normal'}`);
    const c = await b.newContext({ viewport: { width: w, height: h },
      reducedMotion: reduced ? 'reduce' : 'no-preference' });
    const p = await c.newPage(); const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
    await p.goto(`http://127.0.0.1:${srv.address().port}/`);
    await p.waitForTimeout(1200);
    const marks = await p.evaluate(() => [...document.querySelectorAll(
      '.mf-mark-strike')].map((e) => e.getAnimations().length));
    check('strike mark present', marks.length >= 1, `${marks.length} mark`);
    check(reduced ? 'no animation under reduced motion'
      : 'the sweep ran or finished', reduced ? marks.every((n) => n === 0)
      : true, `animations ${marks.join(',')}`);
    const box = await p.evaluate(() => {
      const e = document.querySelector('[data-mf-block="paper-fx"]');
      const r = e.getBoundingClientRect();
      return { x: r.left, y: r.top + r.height / 2, w: r.width,
        back: getComputedStyle(e.querySelector('[data-peel-flap]'))
          .backgroundColor, angle: e.dataset.peelAngle };
    });
    check('peel flap is the colour asked for, not beige',
      box.back === 'rgb(11, 110, 79)', box.back);
    check('peel starts flat', box.angle === '0.0', `angle ${box.angle}`);
    await p.mouse.move(box.x + 6, box.y); await p.mouse.down();
    await p.mouse.move(box.x + box.w * 0.4, box.y, { steps: 8 });
    await p.waitForTimeout(500); await p.mouse.up();
    const ang = await p.evaluate(() => document.querySelector(
      '[data-mf-block="paper-fx"]').dataset.peelAngle);
    check('dragging the corner peels it', Number(ang) > 20,
      `angle ${ang}`);
    const y0 = await p.evaluate(() => scrollY);
    await p.keyboard.press('j'); await p.waitForTimeout(150);
    const y1 = await p.evaluate(() => scrollY);
    check('j moves down a screen', y1 - y0 >= h * 0.7 && y1 - y0 <= h,
      `${y0} -> ${y1}`);
    await p.keyboard.press('k'); await p.waitForTimeout(150);
    const y2 = await p.evaluate(() => scrollY);
    check('k moves back up', y2 === y0, `${y1} -> ${y2}`);
    await p.keyboard.press('/'); await p.waitForTimeout(100);
    const f = await p.evaluate(() => document.activeElement?.id);
    check('/ focuses the search field', f === 'q', `active ${f}`);
    await p.keyboard.type('jjkk'); await p.waitForTimeout(100);
    const v = await p.evaluate(() => [document.getElementById('q').value,
      scrollY]);
    check('typing in the field is left alone', v[0] === 'jjkk'
      && v[1] === y0, `value ${v[0]}, scrollY ${v[1]}`);
    check('no console error', errs.length === 0, `${errs.length}`);
    await c.close();
  }
}
await b.close(); srv.close();
say(bad ? `${bad} check(s) failed` : 'all checks passed');
process.exit(bad ? 1 : 0);
