// Builds the demo page and the still fallback of each live effect of
// packages/site-shaders (LEDGER 4ng) into packages/site-shaders/demo/.
//   node --import tsx tools/effects-demos.mjs [--no-stills] [--check]
// --check only compares the pages with what is on disk (no stills).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
export const DEMO_DIR = path.join(root, 'packages/site-shaders/demo');
const STILL_AT = { w: 1280, h: 720, t: 2.5 };
const CELL = { w: 512, h: 683 };
const BLUE = ['#070a16', '#1c25ff', '#8a6bff', '#ff7ab8', '#ffd9a0'];
const TEAL = ['#050914', '#1b6bff', '#00d1c1', '#ff6ad5', '#fff6e0'];
const CYAN = ['#04060f', '#0a3cff', '#18d4ff', '#7a5cff', '#e8f6ff'];
const SAND = ['#f2ead9', '#c9742a', '#f0b25a', '#7a3b1e', '#fff3d6'];
const JADE = ['#0b1c17', '#0f7a5c', '#3fd0a0', '#e8c55a', '#f6f1dc'];
const CORAL = ['#1a0f14', '#ff5a4a', '#ffb199', '#5a2a6a', '#fff1e6'];
const ROSE = ['#12071a', '#c2188a', '#ff7bd0', '#5a2bff', '#ffe9f6'];
const INK = ['#0d1220', '#2a3a7a', '#7d93e6', '#e6a15a', '#f4f1ea'];
/** The twelve cards of the atlas (4 by 3): [shader, colours, time,
 * plate id, word, line]. Our own renders; a client swaps in its own. */
const CELLS = [['blob', BLUE, 3, 0, 'Form', 'Soft, heavy, alive'],
  ['plate', SAND, 0, 6, 'Dune', 'Warm light'],
  ['glass', TEAL, 3, 0, 'Glass', 'Clear as air'],
  ['plate', ROSE, 0, 7, 'Night', 'After dark'],
  ['orb', CYAN, 3, 0, 'Spark', 'Live energy'],
  ['plate', BLUE, 0, 10, 'Silk', 'Folds of light'],
  ['plate', JADE, 0, 9, 'Inlay', 'Pattern, lit'],
  ['plate', CORAL, 0, 8, 'Orbit', 'Soft gravity'],
  ['plate', INK, 0, 11, 'Panel', 'Clean interface'],
  ['blob', ['#120a06', '#ff5a1c', '#ffb36b', '#ff2a6d', '#fff0d6'], 5, 0,
    'Ember', 'Heat, held'],
  ['glass', ['#12071a', '#ff4fd8', '#6a5cff', '#ffd36b', '#fff0f8'], 6, 0,
    'Prism', 'Light, split'],
  ['plate', JADE, 0, 12, 'Oasis', 'Cool at noon']];

function writePpm(f, ppm) {
  const px = Buffer.from(f.rgba);
  const row = f.width * 4;
  const rgb = Buffer.alloc(f.width * f.height * 3);
  for (let y = 0; y < f.height; y++) {
    for (let x = 0; x < f.width; x++) {
      const s = (f.height - 1 - y) * row + x * 4;
      px.copy(rgb, (y * f.width + x) * 3, s, s + 3);
    }
  }
  fs.writeFileSync(ppm, Buffer.concat([Buffer.from(
    `P6\n${f.width} ${f.height}\n255\n`), rgb]));
}

/** One frame as a small jpg (the still fallback of the effect). */
function writeStill(f, file) {
  const ppm = `${file}.ppm`;
  writePpm(f, ppm);
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', ppm, '-vf',
    'scale=960:-2', '-q:v', '5', file]);
  fs.rmSync(ppm);
}

const CARD_CSS = `*{margin:0;box-sizing:border-box}body{width:2048px;
height:2048px;display:grid;grid-template:repeat(3,683px)/repeat(4,512px);
font:600 16px/1 system-ui,sans-serif;background:#111}
.c{position:relative;overflow:hidden;color:#fff}
.c img{position:absolute;inset:0;width:100%;height:100%;
object-fit:cover}
.c i{position:absolute;left:30px;top:30px;font-style:normal;
font-size:17px;letter-spacing:.14em;opacity:.85}
.c u{position:absolute;right:30px;top:30px;text-decoration:none;
font-size:17px;letter-spacing:.14em;opacity:.85}
.c b{position:absolute;left:28px;bottom:72px;font-size:112px;
font-weight:700;letter-spacing:-.055em;line-height:.9;
text-shadow:0 2px 24px rgba(0,0,0,.3)}
.c::after{content:'';position:absolute;inset:50% 0 0;
background:linear-gradient(transparent,rgba(0,0,0,.55))}
.c i,.c u,.c b,.c span{z-index:2}
.c span{position:absolute;left:30px;bottom:30px;font-size:20px;
font-weight:500;opacity:.85}`;

/** Captions of the curated sets (tools/effects-imagery.mjs): one word
 * and one line a card, set small so no word runs off its card. */
const WORDS = {
  cobalt: [['Form', 'Ribbed, glazed'], ['Orb', 'One red point'],
    ['Arch', 'Shadow as colour'], ['Vessel', 'Glass and block'],
    ['Fold', 'Paper, edged'], ['Stack', 'Three and one'],
    ['Ring', 'Held in air'], ['Vase', 'A single band'],
    ['Drape', 'Cloth on block'], ['Echo', 'Rings, one red'],
    ['Drop', 'Gloss on matte'], ['Stair', 'Curved steps']],
  iris: [['Bloom', 'Chrome, lit'], ['Prism', 'Edge of light'],
    ['Mercury', 'Liquid metal'], ['Film', 'Soap and sky'],
    ['Foil', 'Folded colour'], ['Slab', 'Black, struck'],
    ['Beads', 'Chrome cluster'], ['Halo', 'Glass ring'],
    ['Pearl', 'Opal sheen'], ['Fan', 'Thin glass'],
    ['Shell', 'Spiral, mirrored'], ['Seam', 'Split, glowing']] };
const SET_CSS = `.c b{font-size:64px;letter-spacing:-.04em;bottom:70px}
.c span{font-size:19px}`;

/** The atlas: twelve of our own renders with a line of type over each,
 * set in a 2048 px square (4 by 3); a client swaps in its own. */
async function writeAtlas(m, file, set, plain) {
  const { launch } = await import('./lib/effects-shoot.mjs');
  const cells = [];
  const art = (i) => path.join(DEMO_DIR, set ? `art-${set}` : 'art',
    `${String(i + 1).padStart(2, '0')}.jpg`);
  for (const [i, [name, hexes, t, id]] of CELLS.entries()) {
    if (fs.existsSync(art(i))) {
      // our picture from tools/card-art.mjs, in place of the shader render
      cells.push(`data:image/jpeg;base64,${fs.readFileSync(art(i))
        .toString('base64')}`);
      continue;
    }
    const f = await m.renderFrame(name, hexes, CELL, t, { scroll: id });
    if (!f) throw new Error('no software WebGL: cannot make the atlas');
    const ppm = `${file}.${i}.ppm`;
    writePpm(f, ppm);
    const png = `${file}.${i}.png`;
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', ppm, png]);
    cells.push(`data:image/png;base64,${fs.readFileSync(png)
      .toString('base64')}`);
    fs.rmSync(ppm); fs.rmSync(png);
  }
  const css = CARD_CSS + (set ? SET_CSS : '')
    + (plain ? '.c i,.c u,.c b,.c span,.c::after{display:none}' : '');
  const html = `<style>${css}</style>${cells.map((src, i) => {
    const [big, small] = set ? WORDS[set][i] : CELLS[i].slice(4);
    const n = String(i + 1).padStart(2, '0');
    return `<div class="c"><img src="${src}"><i>N\u00b0 ${n}</i>`
      + `<u>${big.toUpperCase()}</u><b>${big}</b><span>${small}</span>`
      + '</div>';
  }).join('')}`;
  const browser = await launch();
  try {
    const page = await browser.newPage({ viewport: { width: 2048,
      height: 2048 } });
    await page.setContent(html);
    await page.waitForTimeout(500);
    await page.screenshot({ path: file, type: 'jpeg', quality: 84 });
  } finally { await browser.close(); }
}

async function main(argv) {
  const m = await import('../packages/site-shaders/src/index.ts');
  fs.mkdirSync(path.join(DEMO_DIR, 'stills'), { recursive: true });
  let stale = 0;
  const fileOf = (s) => path.join(DEMO_DIR, m.marketingAtlasFile(s));
  const sets = [[undefined], ['iris'], ['cobalt'], ['cobalt', true]];
  if (!argv.includes('--check') && !argv.includes('--no-stills')) {
    for (const [set, plain] of sets) {
      const f = path.join(DEMO_DIR, set ? `atlas-${set}${plain
        ? '-plain' : ''}.jpg` : 'atlas.jpg');
      if (set && !fs.existsSync(path.join(DEMO_DIR, `art-${set}`,
        '12.jpg'))) continue;
      await writeAtlas(m, f, set, plain);
      console.log(`${path.basename(f)} written`);
    }
  }
  const atlasOf = (s) => fs.existsSync(fileOf(s)) ? `data:image/jpeg;base64,${
    fs.readFileSync(fileOf(s)).toString('base64')}` : undefined;
  for (const s of m.MARKETING_DEMOS) {
    const atlas = atlasOf(s);
    const file = path.join(DEMO_DIR, `${s.name}.html`);
    const html = m.marketingDemoPage(s, `stills/${s.name}.jpg`);
    const measure = m.marketingDemoPage(s, `stills/${s.name}.jpg`,
      { budget: false });
    const mfile = path.join(DEMO_DIR, `${s.name}.measure.html`);
    if (argv.includes('--check')) {
      const same = fs.existsSync(file) && fs.readFileSync(file, 'utf8')
        === html && fs.existsSync(mfile)
        && fs.readFileSync(mfile, 'utf8') === measure;
      if (!same) { stale++; console.error(`${s.name}: demo is stale`); }
      continue;
    }
    fs.writeFileSync(file, html);
    fs.writeFileSync(mfile, measure);
    if (argv.includes('--no-stills')) continue;
    const f = await m.renderFrame(s.name, s.hexes, { w: STILL_AT.w,
      h: STILL_AT.h }, STILL_AT.t, { ...((s.atlas || s.env) && atlas
      ? { atlas } : {}) });
    if (!f) throw new Error('no software WebGL: cannot make the stills');
    writeStill(f, path.join(DEMO_DIR, 'stills', `${s.name}.jpg`));
    console.log(`${s.name}: page and still written`);
  }
  if (stale) process.exitCode = 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
