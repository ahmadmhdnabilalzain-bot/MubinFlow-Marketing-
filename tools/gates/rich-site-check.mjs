// Checks a rich (3D or motion-heavy) page and a scene budget the way a
// senior would before launch. Usage:
//   node rich-site-check.mjs page.html [a.js b.js]
//                       checks the HTML (and the scripts it loads)
//   node rich-site-check.mjs scene.json    checks a scene manifest
// Tier figures are starting points. A manifest's "budget" object holds
// the concept's written budget and replaces them.
// Exit code 1 when any finding has level "fail". Nothing is sent
// anywhere; it only reads the file it is given.
import fs from 'node:fs';

const f = (level, id, msg) => ({ level, id, msg });
const tags = (html, name) =>
  [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map((m) => m[0]);
const has = (tag, attr) => new RegExp(`\\b${attr}\\b`, 'i').test(tag);
const attr = (tag, a) =>
  (tag.match(new RegExp(`\\b${a}\\s*=\\s*"([^"]*)"`, 'i')) || [])[1];

export function visibleText(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function checkHead(html) {
  const out = [];
  if (!/<html\b[^>]*\blang\s*=/i.test(html))
    out.push(f('fail', 'no-lang', 'html has no lang attribute'));
  if (!/<title>[^<]+<\/title>/i.test(html))
    out.push(f('fail', 'no-title', 'page has no title'));
  if (!/<meta[^>]+name="description"/i.test(html))
    out.push(f('warn', 'no-description', 'no meta description'));
  if (!/<meta[^>]+name="viewport"/i.test(html))
    out.push(f('fail', 'no-viewport', 'no viewport meta'));
  return out;
}

function checkImages(html) {
  const out = [];
  const imgs = tags(html, 'img');
  if (imgs[0] && /loading\s*=\s*"?lazy/i.test(imgs[0]))
    out.push(f('fail', 'lazy-hero', 'first image is lazy-loaded'));
  if (imgs[0] && !has(imgs[0], 'fetchpriority'))
    out.push(f('warn', 'no-fetchpriority', 'first image lacks a priority'));
  if (imgs.some((t) => !(has(t, 'width') && has(t, 'height'))))
    out.push(f('warn', 'img-size', 'an img lacks width and height'));
  return out;
}

function checkCanvas(html) {
  const out = [];
  for (const c of tags(html, 'canvas')) {
    const named = /role\s*=\s*"img"/i.test(c) && has(c, 'aria-label');
    if (!named && !/aria-hidden\s*=\s*"true"/i.test(c))
      out.push(f('fail', 'canvas-unnamed',
        'canvas is neither role=img with a label nor aria-hidden'));
  }
  return out;
}

function checkContent(html) {
  const out = [];
  if (!/<h1\b/i.test(html))
    out.push(f('fail', 'no-h1', 'no h1 in the first response'));
  const rich = /<canvas\b|<video\b/i.test(html);
  if (rich && visibleText(html).length < 200)
    out.push(f('fail', 'thin-html',
      'under 200 characters of text beside a scene or video'));
  return out;
}

function checkJsonLd(html) {
  const blocks = [...html.matchAll(
    /<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)];
  if (!blocks.length)
    return [f('warn', 'no-jsonld', 'no JSON-LD structured data')];
  const out = [];
  for (const b of blocks) {
    try { JSON.parse(b[1]); } catch {
      out.push(f('fail', 'jsonld-parse', 'a JSON-LD block does not parse'));
    }
  }
  return out;
}

function checkMotion(html, extra = '') {
  const out = [];
  const moves = /<canvas\b|<video[^>]+autoplay|requestAnimationFrame/i;
  if (moves.test(html + extra) &&
      !/prefers-reduced-motion/i.test(html + extra))
    out.push(f('fail', 'no-reduced-motion',
      'motion present, prefers-reduced-motion never read'));
  if (/<video[^>]+autoplay/i.test(html) &&
      !/<button[^>]*>[^<]*(pause|play)/i.test(html))
    out.push(f('warn', 'no-pause', 'autoplay video with no pause button'));
  return out;
}

function checkFonts(html) {
  const out = [];
  for (const l of tags(html, 'link')) {
    if (/as\s*=\s*"font"/i.test(l) && !has(l, 'crossorigin'))
      out.push(f('fail', 'font-crossorigin',
        'font preload without crossorigin is fetched twice'));
  }
  const faces = (html.match(/@font-face\s*{[^}]*}/gi) || [])
    .filter((x) => /url\(/i.test(x));   // local() fallbacks need none
  if (faces.some((x) => !/font-display/i.test(x)))
    out.push(f('warn', 'font-display', '@font-face without font-display'));
  if (faces.some((x) => /font-display\s*:\s*block/i.test(x)))
    out.push(f('warn', 'font-block', 'font-display: block hides text'));
  return out;
}

function checkScripts(html) {
  const mods = [...html.matchAll(
    /<script[^>]+type="module"[^>]*>([\s\S]*?)<\/script>/gi)];
  const eager = mods.some((m) =>
    /^\s*import\s[^(]*from\s+['"](three|@react-three[^'"]*)['"]/m
      .test(m[1]));
  return eager ? [f('fail', 'scene-in-first-script',
    'scene library imported statically by a page script')] : [];
}

// extra: text of the page's own scripts, so a check can see into them
export function checkPage(html, extra = '') {
  return [checkHead, checkImages, checkCanvas, checkContent, checkJsonLd,
    checkMotion, checkFonts, checkScripts].flatMap((c) => c(html, extra));
}

// bytes per pixel of a texture as the GPU holds it
export const BPP = { rgba8: 4, rgb8: 3, 'astc-4x4': 1, 'astc-6x6': 0.444,
  bc7: 1, bc1: 0.5, etc2: 0.5 };
const TIERS = {
  mid: { calls: 100, tris: 150000, texMB: 96, maxTex: 2048, shadows: 1,
    post: 0, dpr: 1.5 },
  flagship: { calls: 200, tris: 400000, texMB: 200, maxTex: 4096,
    shadows: 2, post: 2, dpr: 2 },
};

export function textureMB(list = []) {
  const bytes = list.reduce((sum, t) => {
    const bpp = BPP[t.format || 'rgba8'];
    if (bpp === undefined) throw new Error('unknown format ' + t.format);
    return sum + t.w * t.h * bpp * (t.mips === false ? 1 : 4 / 3);
  }, 0);
  return bytes / 1048576;
}

export function checkSceneBudget(m) {
  if (!TIERS[m.tier]) throw new Error('tier must be mid or flagship');
  for (const [key, value] of Object.entries(m.budget || {})) {
    if (!(key in TIERS[m.tier]) || typeof value !== 'number') {
      throw new Error(`unknown budget key or not a number: ${key}`);
    }
  }
  const t = { ...TIERS[m.tier], ...m.budget };
  const mb = textureMB(m.textures);
  const out = [];
  const over = (id, have, max, what) => have > max &&
    out.push(f('fail', id, `${what} ${have} over ${max} for ${m.tier}`));
  over('draw-calls', m.drawCalls || 0, t.calls, 'draw calls');
  over('triangles', m.triangles || 0, t.tris, 'triangles');
  over('texture-mb', Math.round(mb), t.texMB, 'texture MB');
  over('shadows', m.shadowLights || 0, t.shadows, 'shadow lights');
  over('post', m.postPasses || 0, t.post, 'post passes');
  over('dpr', m.pixelRatio || 1, t.dpr, 'pixel ratio');
  for (const x of m.textures || [])
    over('texture-size', Math.max(x.w, x.h), t.maxTex, x.name || 'texture');
  return { textureMB: Math.round(mb * 10) / 10, findings: out };
}

export function run(file, more = []) {
  const raw = fs.readFileSync(file, 'utf8');
  if (file.endsWith('.json')) return checkSceneBudget(JSON.parse(raw));
  const extra = more.map((p) => fs.readFileSync(p, 'utf8')).join('\n');
  return { findings: checkPage(raw, extra) };
}

if (process.argv[1] && process.argv[1].endsWith('rich-site-check.mjs') &&
    process.argv[2]) {
  const r = run(process.argv[2], process.argv.slice(3));
  if (r.textureMB !== undefined) console.log('texture MB', r.textureMB);
  for (const x of r.findings) console.log(x.level, x.id, '-', x.msg);
  const bad = r.findings.filter((x) => x.level === 'fail').length;
  console.log(bad ? `${bad} failing` : 'no failing checks');
  process.exit(bad ? 1 : 0);
}
