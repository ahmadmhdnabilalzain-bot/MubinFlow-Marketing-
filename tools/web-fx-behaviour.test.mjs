// Behaviour the reviews left to the adapters (W-CAPC-WIRE): every fx
// effect runs on a client page, so these hold for each mount.
import test from './lib/web-browser-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { findable, withFx } from './live/web-capc-wire/unit.mjs';
import { buildPages } from './lib/web-blocks-gen.mjs';
import { banOf } from './gen-web-blocks.mjs';
import { assemble } from './lib/web-assemble.mjs';
import { browse, tmpRoot } from './live/web-capc-wire/browse.mjs';

const skip = (await findable()) ? false : 'no Chromium here';
const T = { skip, timeout: 120000 };

test('gallery reserve gives the picture boxes back on dispose', T,
  () => withFx('<ul id=g><li><img width=600 height=400 alt=a></li></ul>',
    async (page) => {
    const r = await page.evaluate(() => {
      const li = document.querySelector('li');
      li.style.cssText = 'color:red';
      const was = [li.style.cssText, document.querySelector('img').style
        .cssText];
      const g = window.fx.gallery.mountGalleryFx(
        document.getElementById('g'), 'masonry', { reducedMotion: true });
      const during = li.style.aspectRatio;
      g.dispose();
      return { was, during, after: [li.style.cssText,
        document.querySelector('img').style.cssText] };
    });
    assert.ok(r.during, 'the box was reserved while mounted');
    assert.deepEqual(r.after, r.was);
  }));

test('text-swap and text-cycle give the client markup back', T,
  () => withFx('<p id=a>Roasted <b>on</b> Thursday</p><p id=b>Fresh '
    + '<i>every</i> week</p><p id=c>Shipped <u>on</u> Friday</p>',
  async (page) => {
    const r = await page.evaluate(() => {
      const { swap, cycle } = window.fx, env = { reducedMotion: false };
      const a = document.getElementById('a'), b = document.getElementById('b');
      const c = document.getElementById('c');
      const ha = a.innerHTML, hb = b.innerHTML, hc = c.innerHTML;
      const rot = swap.mountRotator(a, ['One', 'Two'], env);
      const flap = swap.mountFlapBoard(c, ['One', 'Two'], env);
      const cyc = cycle.mountTextCycle(b, { reducedMotion: true },
        { kind: 'scramble' });
      rot.dispose(); flap.dispose(); cyc.cancel();
      return [a.innerHTML === ha, b.innerHTML === hb, c.innerHTML === hc];
    });
    assert.deepEqual(r, [true, true, true]);
  }));

test('the scramble keeps the markup when it finishes by itself', T,
  () => withFx('<p id=b>Fresh <i>every</i> week</p>', async (page) => {
    const r = await page.evaluate(async () => {
      const b = document.getElementById('b'), h = b.innerHTML;
      const run = window.fx.cycle.mountTextCycle(b,
        { reducedMotion: false }, { kind: 'scramble', duration: 120 });
      await run.finished;
      return b.innerHTML === h;
    });
    assert.equal(r, true);
  }));

test('marks and the text raster are laid again when a font loads', T,
  () => withFx('<p id=m style="font:32px serif;width:300px">Every bag is '
    + 'roasted on Thursday.</p><h2 id=t style="font:48px serif">Marsa</h2>',
  async (page) => {
    const r = await page.evaluate(async () => {
      const { marks, gl } = window.fx;
      const m = document.getElementById('m');
      const h = marks.markPhrase(m, 'roasted on Thursday',
        { animate: false });
      const first = h.boxes[0];
      document.fonts.dispatchEvent(new Event('loadingdone'));
      const again = h.boxes[0] !== first;
      h.revert();
      const t = document.getElementById('t');
      const g = gl.mountTextGl(t, { reducedMotion: false, webgl: true },
        { mode: 'ascii' });
      const c1 = g?.canvas;
      document.fonts.dispatchEvent(new Event('loadingdone'));
      const c2 = g?.canvas;
      g?.dispose();
      return { again, gl: !!g, moved: !g || c1 !== c2,
        left: t.querySelectorAll('canvas').length };
    });
    assert.equal(r.again, true, 'the marks were not laid again');
    assert.equal(r.moved, true, 'the raster was not taken again');
    assert.equal(r.left, 0, 'no canvas is left after dispose');
  }));

test('image trail and burn-through: positioned host, named canvas', T,
  async () => {
    const dir = tmpRoot();
    const FILES = ['media/shop.png'];
    fs.mkdirSync(path.join(dir, 'media'), { recursive: true });
    fs.writeFileSync(path.join(dir, FILES[0]), Buffer.from('iVBORw0KGgoAAAA'
      + 'NSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/iZk9HQ'
      + 'AAAABJRU5ErkJggg==', 'base64'));
    const mount = (mode) => `<div data-mf-block="cursor-image" `
      + `data-mf-props='{"mode":"${mode}"}' style="position:static;`
      + `min-height:200px"><img src="media/shop.png" alt="The roastery front"`
      + ` width="600" height="400"></div>`;
    const html = `<!doctype html><html lang="en" dir="ltr"><head>`
      + `<meta charset="utf-8"><title>T</title></head><body><h1>Hi</h1>`
      + `${mount('trail')}${mount('burn')}</body></html>`;
    const a = await assemble(html, { dir, files: FILES });
    assert.equal(a.ok, true, JSON.stringify(a.faults));
    fs.writeFileSync(path.join(dir, 'index.html'), a.html);
    const { findChromium } = await import(
      '../packages/site-look/src/chromium.ts');
    const rows = await browse([dir], await findChromium());
    const row = rows.find((r) => r.mode === 'normal' && r.w === 1440);
    assert.deepEqual(row.errs, []);
    const info = row.mounts;
    assert.equal(info.length, 2);
    assert.ok(info.every((m) => m.state === 'mounted'), JSON.stringify(info));
    assert.ok(info.every((m) => m.position !== 'static'), JSON.stringify(info));
    assert.equal(info[1].role, 'img');
    assert.equal(info[1].label, 'The roastery front');
  });

test('a banned block is marked "not on client pages" on every page',
  async () => {
    const dir = 'skills/web-blocks';
    const cat = JSON.parse(fs.readFileSync('org/web-blocks.json', 'utf8'))
      .blocks;
    const banned = cat.filter((d) => banOf(d)).map((d) => d.id);
    assert.ok(banned.includes('shader-aurora'), 'aurora is a banned block');
    for (const f of fs.readdirSync(dir)) {
      const text = fs.readFileSync(path.join(dir, f), 'utf8');
      for (const id of banned) {
        const at = text.indexOf(`\n## ${id}\n`);
        if (at >= 0) {
          const sec = text.slice(at, text.indexOf('\n## ', at + 4) + 1
            || undefined);
          assert.match(sec, /\*\*Not on client pages:\*\*/, `${f}: ${id}`);
        }
        if (f === 'SKILL.md' && text.includes(`\`${id}\``)) {
          assert.match(text.replace(/\n\s+/g, ' '),
            new RegExp(`\`${id}\` \\(not on client pages\\)`), id);
        }
      }
    }
    // the generator marks it whatever block is given
    const d = cat.find((x) => x.id === 'shader-aurora');
    const one = (b) => Object.values(buildPages([{ ...d, what: 'x',
      reducedMotion: 'x', fallback: 'x', rtl: { ...d.rtl, how: 'x' } }],
    () => b)).join('\n');
    assert.match(one('reason'), /Not on client pages/);
    assert.doesNotMatch(one(null), /Not on client pages/);
  });
