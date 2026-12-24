// One step for any client's directed opening: where the order's folder
// holds `walk-in/walk-in.json`, the composed home page's first screen
// gives way to that opening. Its style is fenced inside it (@scope), no
// script stands in the page, and every panel leads to a built page.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { optimisePictures } from './site-images.mjs';

export const openingData = (orderDir) => {
  const file = path.join(orderDir, 'walk-in', 'walk-in.json');
  return fs.existsSync(file) ? file : null;
};

// rules that must stand outside a scope
const WHOLE = new RegExp(['@view-transition', '::view-transition-group',
  '@font-face'].map((r) => `${r}[^{]*\\{[^}]*\\}`).join('|'), 'g');

const ROOTED = /(?<![\w-])((?:\.wi(?:-3d|-warm|-rest)?)+)(?![\w-])/g;

/** The walk-in's sheet, holding only inside its own block. */
export function fenced(css) {
  const out = [];
  const inside = css.replace(WHOLE, (rule) => {
    out.push(rule);
    return '';
  })
    .replace(/(^|[}\n])\s*(:root|body)\s*\{/g, '$1:scope{')
    // the state classes sit on the block itself
    .replace(ROOTED, ':scope$1');
  return `${out.join('\n')}\n@scope (.wi) {\n${inside.trim()}\n}\n`;
}

const sri = (code) => `sha256-${createHash('sha256').update(code)
  .digest('base64')}`;

// the first picture is painted before any of the 3D is fetched
const boot = (files) => `(function(){
var w=document.querySelector("[data-walk-in]");
if(window.WebGL2RenderingContext)w.classList.add("wi-3d");
var list=${JSON.stringify(files, null, 1)};
function add(i){var f=list[i];if(!f)return;
var s=document.createElement("script");s.src=f[0];s.integrity=f[1];
s.onload=function(){add(i+1)};
s.onerror=function(){w.classList.remove("wi-3d")};
document.body.append(s)}
addEventListener("load",function(){requestAnimationFrame(function(){
setTimeout(function(){add(0)})})})})();`;

/** The page's policy, when it has one, lets exactly these scripts run. */
const allowed = (html, hashes) => html.replace(/(script-src)\s+/,
  `$1 ${hashes.map((h) => `'${h}'`).join('\n')}\n`);

// the panels are shown a third of a wide screen, the whole of a phone
const PANEL_SIZES = '(max-width: 700px) 100vw, 33vw';
const ARRIVAL_SIZES = '(max-width: 72rem) 100vw, 72rem';

/** Pictures from the English folder, at the sizes shown, as WebP and
 * AVIF (lab vitals). */
const sized = (site, html, sizes) => optimisePictures(site, html.replace(
  /src="(screens\/[^"]*)"/g, `data-sizes="${sizes}" src="/en/$1"`));

/** A product's page opens on the picture its panel showed (5cb). */
async function arriveOn(site, file, src, name) {
  const html = fs.readFileSync(file, 'utf8');
  const img = await sized(site, `<img src="${src}" alt="${name}"
 style="display:block;width:100%;height:auto">`, ARRIVAL_SIZES);
  fs.writeFileSync(file, html.replace(/<main\b[^>]*>/, (main) => `${main}
<figure class="op-arrival" style="margin:0 auto;max-width:72rem;
padding:1.5rem 1rem 0">${img}</figure>`));
}

// each panel's page and the picture it shows
const PANELS = new RegExp('data-mf-panel\\s+href="([^"]+)"[^>]*>'
  + '<img\\s+src="([^"]+)"\\s+alt="([^"]*)"', 'g');
const HERO = /<section class="hero st[ "][\s\S]*?<\/section>/;

// a panel's picture carries its product's name, so its link has words
const LEAF = new RegExp('(data-mf-panel[^>]*><img\\s+src="[^"]*"\\s+alt=")'
  + '("[\\s\\S]*?class="wi-name"[^>]*>)([\\s\\S]*?)</a>', 'g');
const named = (html) => html.replace(LEAF, (_, open, rest, name) =>
  `${open}${name.replace(/<[^>]*>|\n/g, ' ').replace(/\s+/g, ' ').trim()
  }${rest}${name}</a>`);

/** The opening's markup as a block of the page, without its script. */
function blockOf(html) {
  const main = /<main class="(wi[^"]*)"[^>]*>([\s\S]*)<\/main>/.exec(html);
  if (!main) throw new Error('the walk-in wrote no opening block');
  return `<div class="${main[1]}" data-walk-in>${
    named(main[2].replace(/<script>[\s\S]*?<\/script>\s*/g, ''))}</div>`;
}

async function built(data) {
  const { buildWalkIn } = await import(
    '../../packages/site-runtime/src/walk-in/build.ts');
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'opening-'));
  // its own stand-in pages are thrown away: the site's pages are linked
  await buildWalkIn(data, out, { trial: true });
  return out;
}

/** Places the order's opening on the built English home page; returns
 * the faults, [] when placed or when the order holds no opening. */
export async function placeOpening(site, orderDir) {
  const data = openingData(orderDir);
  if (!data) return [];
  const home = path.join(site, 'en', 'index.html');
  const page = fs.existsSync(home) && fs.readFileSync(home, 'utf8');
  if (!page || !HERO.test(page)) {
    return ['opening: the English home page has no first screen to give'];
  }
  const tmp = await built(data);
  try {
    const own = fs.readFileSync(path.join(tmp, 'index.html'), 'utf8');
    const en = path.dirname(home);
    for (const f of ['screens', 'brand', 'assets.js', 'walk-in.js']) {
      if (fs.existsSync(path.join(tmp, f))) {
        fs.cpSync(path.join(tmp, f), path.join(en, f), { recursive: true });
      }
    }
    const css = fenced(/<style>([\s\S]*?)<\/style>/.exec(own)?.[1] ?? '');
    const bare = blockOf(own);
    const block = await sized(site, bare, PANEL_SIZES);
    const code = boot(['assets.js', 'walk-in.js'].map((f) => [f,
      sri(fs.readFileSync(path.join(en, f)))]));
    const hashes = [sri(code), ...['assets.js', 'walk-in.js'].map((f) =>
      sri(fs.readFileSync(path.join(en, f))))];
    fs.writeFileSync(home, allowed(page, hashes)
      .replace(HERO, () => block)
      .replace('</head>', () => `<style>\n${css}
.wi-card picture{display:contents}</style>\n</head>`)
      .replace('</body>', () => `<script>${code}</script>\n</body>`));
    for (const [, href, src, name] of bare.matchAll(PANELS)) {
      const to = path.join(en, href);
      if (fs.existsSync(to)) await arriveOn(site, to, src, name);
    }
    return [];
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}
