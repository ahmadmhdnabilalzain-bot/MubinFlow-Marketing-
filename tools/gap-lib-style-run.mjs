#!/usr/bin/env node
// The free proof of W-GAP-LIB-STYLE (LEDGER 4vy, 4kg): every new scene
// family, shader look, style system and the feature story are written
// as an order's draft would write them, built by the order's own build
// step (assemble: the checks, the bundle, the CSP), opened in headless
// Chromium (software WebGL2) at 390 and 1440 px, and measured.
//   node --import tsx tools/gap-lib-style-run.mjs [out-dir]
// No model call, no picture or video model, no client order.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { assemble } from './lib/web-assemble.mjs';
import { SIZES, launch, serve, shoot } from './lib/gap-lib-style-shoot.mjs';
import { MARKETING_STYLE_SYSTEMS } from
  '../packages/ui-library/src/style-systems.ts';
import { marketingStyleVars } from
  '../packages/ui-library/src/style-systems.ts';
import { NEW_SHADER_FAMILIES, REDUCED_PAGES, SCENE_FAMILIES,
  scenePage, shaderPage,
  storyPage, stylePage } from './lib/gap-lib-style-pages.mjs';

const OUT = path.resolve(process.argv[2] ?? 'lab/w-gap-lib-style');
// the assembled pages (with the runtime) stay in the temp folder: they
// are scanned by the ui-bans check if they sit under lab/
const PAGES = path.join(os.tmpdir(), 'w-gap-lib-style-pages');
const CAPS = path.join(OUT, 'captures');
const say = (s) => process.stdout.write(`${s}\n`);

/** Stand-in pictures for the story, drawn here (no picture model). */
function drawn(dir) {
  fs.mkdirSync(path.join(dir, 'img'), { recursive: true });
  return [[1600, 1000, 'a'], [1200, 1500, 'b'], [1400, 1400, 'c']].map(
    ([w, h, n]) => {
      const f = `img/${n}.webp`;
      execFileSync('convert', ['-size', `${w}x${h}`, 'plasma:fractal',
        '-blur', '0x6', '-quality', '60', path.join(dir, f)]);
      return f;
    });
}

function plan() {
  const out = SCENE_FAMILIES.map((f) => ({ id: `scene-${f}`,
    html: scenePage(f) }));
  for (const f of NEW_SHADER_FAMILIES) for (const n of [0, 1, 2])
    out.push({ id: `shader-${f}-${n + 1}`, html: shaderPage(f, n) });
  for (const s of MARKETING_STYLE_SYSTEMS) out.push({ id: `style-${s.id}`,
    html: stylePage(s), style: s });
  out.push({ id: 'story', story: true });
  return out;
}

async function build(p) {
  const dir = path.join(PAGES, p.id);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const files = p.story ? drawn(dir) : [];
  const html = p.story ? storyPage(files) : p.html;
  const r = await assemble(html, { dir, files });
  if (!r.ok) throw new Error(`${p.id}: ${JSON.stringify(r.faults)}`);
  fs.writeFileSync(path.join(dir, 'index.html'), r.html);
  return { blocks: r.blocks, gzip: r.runtime?.gzip };
}

const probeStyle = () => () => {
  const m = document.querySelector('[data-mf-block="style-system"]');
  return { ink: m.style.getPropertyValue('--mf-ink'),
    accent: m.style.getPropertyValue('--mf-accent'),
    space: m.style.getPropertyValue('--mf-space'),
    icon: m.style.getPropertyValue('--mf-icon-stroke'), style: m
      .getAttribute('data-mf-style') };
};
const probeStory = () => ({ items: document.querySelectorAll('.fs-item')
  .length, hidden: [...document.querySelectorAll('.fs-item')].filter(
  (i) => getComputedStyle(i).opacity === '0').length });

async function main() {
  fs.rmSync(CAPS, { recursive: true, force: true });
  fs.mkdirSync(CAPS, { recursive: true });
  const todo = plan(), built = {};
  for (const p of todo) { built[p.id] = await build(p); say(`built ${p.id}`); }
  const srv = await serve(PAGES);
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await launch(), rows = [];
  for (const p of todo) for (const size of SIZES) {
    const opt = { full: !!(p.style || p.story), scroll: !!p.story,
      probe: p.style ? probeStyle(p.style) : p.story ? probeStory : null };
    const file = path.join(CAPS, `${p.id}-${size.w}.webp`);
    const row = { page: p.id, ...built[p.id], ...await shoot(browser,
      `${base}/${p.id}/`, size, file, opt) };
    rows.push(row); say(JSON.stringify({ ...row, extra: undefined }));
  }
  for (const id of REDUCED_PAGES) rows.push({ page: id,
    mode: 'reduced-motion', ...await shoot(browser, `${base}/${id}/`,
      SIZES[0], path.join(CAPS, `${id}-reduced.webp`), { reduced: true,
        probe: id === 'story' ? probeStory : null }) });
  rows.push({ page: 'story', mode: 'no-script', ...await shoot(browser,
    `${base}/story/`, SIZES[0], path.join(CAPS, 'story-noscript.webp'),
    { noScript: true, full: true }) });
  await browser.close(); srv.close();
  const doc = { stamp: new Date().toISOString(), spendUsd: 0, rows,
    styleTokens: MARKETING_STYLE_SYSTEMS.map((s) => [s.id,
      marketingStyleVars(s.id)['--mf-accent']]) };
  fs.writeFileSync(path.join(OUT, 'run.json'),
    `${JSON.stringify(doc, null, 1)}\n`);
  say(`wrote ${rows.length} rows`);
}
main().catch((e) => { console.error(e); process.exit(1); });
